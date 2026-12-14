import test from 'node:test';
import assert from 'node:assert/strict';
import { setAnalytics, toCsv, toIcs, foldLine, renderDivision, renderIndex, renderCountry, renderSitemap, CSV_HEADER, MAX_ROWS } from '../src/render.js';
import { CPV_I18N, LANGS, money, COUNTRIES } from '../src/i18n.js';
import { CPV_DIVISIONS } from '../src/cpv-divisions.js';

const row = { id: '589037-2024', url: 'https://ted.europa.eu/en/notice/-/detail/589037-2024', title: 'Onderhoud noodverlichting, "raam", Antwerpen',
  buyer: 'Antwerpen', city: 'Antwerpen', country: 'BEL', winners: ['VARDA', 'B; C'], value: { amount: 1234567, currency: 'EUR' },
  framework: true, maxRenewals: 0, cpv: ['50000000'], end: '2027-09-27', endBasis: 'start + duration', division: '50' };

test('CSV: BOM, header, quoting', () => {
  const csv = toCsv([row]);
  assert.ok(csv.startsWith('﻿' + CSV_HEADER.join(',')));
  assert.match(csv, /"Onderhoud noodverlichting, ""raam"", Antwerpen"/);
  assert.match(csv, /2027-09-27,2027-03-27,/);
  assert.match(csv, /,1234567,EUR,yes,0,50000000,/);
});

test('ICS: valid structure, escaping, folding at 75 octets', () => {
  const ics = toIcs([row], { name: 'Test, feed' });
  const lines = ics.split('\r\n');
  assert.equal(lines[0], 'BEGIN:VCALENDAR');
  assert.ok(ics.includes('X-WR-CALNAME:Test\\, feed'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270327'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20270328'));
  assert.ok(ics.includes('UID:589037-2024@retender-radar'));
  for (const l of lines) assert.ok(Buffer.byteLength(l) <= 75, `line too long: ${l}`);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.ok(unfolded.includes('Incumbent: VARDA\\, B\\; C'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('foldLine keeps multi-byte characters whole', () => {
  const s = 'SUMMARY:' + 'é'.repeat(80);
  const folded = foldLine(s);
  for (const l of folded.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75);
  assert.equal(folded.replace(/\r\n /g, ''), s);
});

test('HTML escapes and links', () => {
  const html = renderDivision({ code: 'BEL', name: 'Belgium' }, '50', [{ ...row, title: '<script>x</script>' }], { generated: '2026-12-14' });
  assert.ok(!html.includes('<script>x'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('href="../bel/50.ics"'));
  assert.ok(html.includes('Repair and maintenance services'));
  assert.ok(html.includes('EUR 1.2 M'));
  const idx = renderIndex([{ code: 'BEL', name: 'Belgium', count: 3 }], { generated: '2026-12-14' });
  assert.ok(idx.includes('href="bel/index.html"'));
});

test('pages in fr/nl/de: lang, SEO title, hreflang, links to the shared feeds', () => {
  const c = { code: 'BEL', name: 'Belgium' };
  const fr = renderDivision(c, '45', [{ ...row, division: '45' }], { generated: '2026-12-14', until: '2028-06-14', lang: 'fr' });
  assert.match(fr, /<html lang="fr">/);
  assert.match(fr, /<title>Travaux de construction : marchés publics qui expirent en Belgique/);
  assert.ok(fr.includes('href="../../bel/45.ics"'));
  assert.ok(fr.includes('<link rel="canonical" href="https://arvtekearn.github.io/retender-radar/fr/bel/45.html">'));
  for (const l of ['en', 'fr', 'nl', 'de']) assert.ok(fr.includes(`hreflang="${l}"`));
  assert.ok(fr.includes('hreflang="x-default" href="https://arvtekearn.github.io/retender-radar/bel/45.html"'));
  assert.ok(fr.includes('1,2 M EUR'));
  const nl = renderCountry(c, [{ code: '45', count: 1 }], { generated: '2026-12-14', until: '2028-06-14', lang: 'nl', list: [row] });
  assert.match(nl, /<title>Aflopende overheidsopdrachten in België, per sector<\/title>/);
  assert.ok(nl.includes('14 juni 2028'));
  const de = renderIndex([{ code: 'DEU', name: 'Germany', count: 1200 }], { generated: '2026-12-14', lang: 'de' });
  assert.ok(de.includes('Deutschland') && de.includes('1.200') && de.includes('href="deu/index.html"'));
  const en = renderDivision(c, '72', [{ ...row, division: '72' }], { generated: '2026-12-14', lang: 'en' });
  assert.ok(en.includes('public contracts for IT services in Belgium'), 'keeps IT capitalised');
});

test('every CPV division and country has fr/nl/de labels', () => {
  for (const d of Object.keys(CPV_DIVISIONS)) for (const l of ['fr', 'nl', 'de']) assert.ok(CPV_I18N[d]?.[l], `${d} ${l}`);
  for (const c of ['BEL', 'NLD', 'LUX', 'FRA', 'DEU']) for (const l of LANGS) assert.equal(COUNTRIES[c][l].length, 2);
  assert.equal(money({ amount: 2.5e9, currency: 'EUR' }, 'de'), '2,5 Mrd. EUR');
});

test('long sector pages show the soonest rows and say so; pack link only when given', () => {
  const list = Array.from({ length: MAX_ROWS + 5 }, (_, i) => ({ ...row, id: `${i}-2024` }));
  const html = renderDivision({ code: 'BEL' }, '50', list, { generated: '2026-12-14' });
  assert.equal((html.match(/<tr><td>2027/g) || []).length, MAX_ROWS);
  assert.ok(html.includes(`${MAX_ROWS} soonest of ${MAX_ROWS + 5}`));
  assert.ok(html.includes('would-pay') && !html.includes('gumroad'));
  const withPack = renderDivision({ code: 'BEL' }, '50', [row], { generated: '2026-12-14', packUrl: 'https://x.test/bel' });
  assert.ok(withPack.includes('href="https://x.test/bel"') && !withPack.includes('would-pay'));
});

test('sitemap', () => {
  const xml = renderSitemap(['index.html', 'fr/bel/45.html'], { base: 'https://e.test/', lastmod: '2026-12-14' });
  assert.ok(xml.includes('<loc>https://e.test/fr/bel/45.html</loc><lastmod>2026-12-14</lastmod>'));
});

test('analytics script only with a GoatCounter code; feed links carry click events', () => {
  const plain = renderDivision({ code: 'BEL' }, '50', [row], { generated: '2026-12-14' });
  assert.ok(!plain.includes('goatcounter.com'));
  assert.ok(plain.includes('data-goatcounter-click="ics-bel-50"'));
  setAnalytics('retender');
  assert.ok(renderIndex([], { generated: '2026-12-14' }).includes('https://retender.goatcounter.com/count'));
  setAnalytics('');
});
