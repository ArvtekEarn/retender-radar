#!/usr/bin/env node
// Re-tender Radar CLI.
//   node bin/radar.js fetch BEL [NLD LUX …]   → data/<CC>.json (normalised award notices since eForms start)
//   node bin/radar.js build [--months 18]     → site/ (HTML pages in en/fr/nl/de, CSV and .ics per country × CPV division)
//   node bin/radar.js pack [BEL …]            → dist/pack/ (paid country data pack: 4 CSV + README)
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchAwards, fetchJsonNode } from '../src/fetch.js';
import { expiringBetween } from '../src/awards.js';
import { toCsv, toIcs, renderIndex, renderCountry, renderDivision, renderSitemap, renderMethod, robots, pagePath, setAnalytics, STYLE, DEFAULT_BASE } from '../src/render.js';
import { allAwardsCsv, incumbentsCsv, buyersCsv, readme } from '../src/pack.js';
import { LANGS } from '../src/i18n.js';
import { checkDrop } from '../src/check.js';
import { COUNTRY_NAMES } from '../src/ted-shared.js';
import { divisionLabel } from '../src/cpv-divisions.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'data');
const siteDir = join(root, 'site');
const [cmd, ...args] = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };

async function fetchCmd() {
  const countries = args.filter((a) => /^[A-Za-z]{3}$/.test(a)).map((a) => a.toUpperCase());
  mkdirSync(dataDir, { recursive: true });
  for (const c of countries) {
    const t0 = Date.now();
    const res = await fetchAwards({ countries: [c], from: flag('from', undefined) }, {
      fetchJson: fetchJsonNode,
      onPage: ({ page, got, total }) => process.stderr.write(`\r${c} page ${page + 1}: ${got}/${total}   `),
    });
    // A pull that stops early (rate limit, TED outage) must not become a thin site.
    if (res.total && res.awards.length < 0.95 * res.total) throw new Error(`${c}: got ${res.awards.length} of ${res.total} notices; refusing a partial pull`);
    writeFileSync(join(dataDir, `${c}.json`), JSON.stringify({ fetched: new Date().toISOString(), ...res }));
    const dated = res.awards.filter((a) => a.end).length;
    console.error(`\n${c}: ${res.awards.length} award notices, ${dated} with an end estimate (${Math.round((100 * dated) / Math.max(1, res.awards.length))} %), ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}

// Pages in every language (en at the root, fr/ nl/ de/), CSV and .ics once per country × sector, sitemap, robots.
// --base: public URL of the site (canonical and hreflang links). --pack-url: Gumroad link with {cc} (bel, nld…), shown
// on country and sector pages once the pack is on sale; omitted = no link.
function buildCmd() {
  const today = flag('today', new Date().toISOString().slice(0, 10));
  const months = Number(flag('months', 18));
  const base = flag('base', DEFAULT_BASE).replace(/\/?$/, '/');
  const packTpl = flag('pack-url', '');
  const repo = flag('repo', process.env.GITHUB_REPOSITORY || 'ArvtekEarn/retender-radar');
  setAnalytics(flag('goatcounter', ''));
  const to = new Date(`${today}T00:00:00Z`); to.setUTCMonth(to.getUTCMonth() + months);
  const until = to.toISOString().slice(0, 10);
  const generated = today;
  const stats = { generated: today, until, countries: {} };
  mkdirSync(siteDir, { recursive: true });
  writeFileSync(join(siteDir, 'style.css'), STYLE);
  writeFileSync(join(siteDir, '.nojekyll'), '');
  const countries = [];
  const paths = ['index.html'];
  for (const f of dataFiles()) {
    const code = f.slice(0, 3);
    const cc = code.toLowerCase();
    const { awards, total } = JSON.parse(readFileSync(join(dataDir, f), 'utf8'));
    const list = expiringBetween(awards, today, until);
    stats.countries[code] = { notices: awards.length, total, dated: awards.filter((a) => a.end).length, ending: list.length };
    const packUrl = packTpl ? packTpl.replace('{cc}', cc) : undefined;
    const byDiv = new Map();
    for (const r of list) { const d = r.division || '00'; if (!byDiv.has(d)) byDiv.set(d, []); byDiv.get(d).push(r); }
    const c = { code, name: COUNTRY_NAMES[code] || code, count: list.length };
    const divisions = [...byDiv.entries()].map(([d, l]) => ({ code: d, count: l.length })).sort((a, b) => a.code.localeCompare(b.code));
    mkdirSync(join(siteDir, cc), { recursive: true });
    for (const [d, l] of byDiv) {
      writeFileSync(join(siteDir, cc, `${d}.csv`), toCsv(l));
      writeFileSync(join(siteDir, cc, `${d}.ics`), toIcs(l, { name: `Re-tender Radar: ${divisionLabel(d)} (${c.name})` }));
    }
    for (const lang of LANGS) {
      const dir = join(siteDir, pagePath(lang, cc));
      mkdirSync(dir, { recursive: true });
      for (const [d, l] of byDiv) writeFileSync(join(dir, `${d}.html`), renderDivision(c, d, l, { generated, until, lang, base, packUrl, repo }));
      writeFileSync(join(dir, 'index.html'), renderCountry(c, divisions, { generated, until, lang, base, list, packUrl, repo }));
    }
    paths.push(`${cc}/index.html`, ...divisions.map((d) => `${cc}/${d.code}.html`));
    countries.push(c);
    console.error(`${code}: ${list.length} contracts ending ${today} → ${until}, ${divisions.length} sectors`);
  }
  for (const lang of LANGS) {
    mkdirSync(join(siteDir, pagePath(lang, '')), { recursive: true });
    writeFileSync(join(siteDir, pagePath(lang, 'index.html')), renderIndex(countries, { generated, until, lang, base }));
    writeFileSync(join(siteDir, pagePath(lang, 'method.html')), renderMethod({ lang, base }));
  }
  paths.push('method.html');
  writeFileSync(join(siteDir, 'stats.json'), JSON.stringify(stats, null, 1));
  writeFileSync(join(siteDir, 'sitemap.xml'), renderSitemap(LANGS.flatMap((l) => paths.map((p) => pagePath(l, p))), { base, lastmod: today }));
  writeFileSync(join(siteDir, 'robots.txt'), robots(base));
  console.error(`${paths.length * LANGS.length} pages in ${LANGS.join(', ')}`);
}

// Paid country pack: dist/pack/<cc>/ (4 CSV + README) zipped by scripts/make-pack.sh.
function packCmd() {
  const today = flag('today', new Date().toISOString().slice(0, 10));
  const months = Number(flag('months', 18));
  const to = new Date(`${today}T00:00:00Z`); to.setUTCMonth(to.getUTCMonth() + months);
  const until = to.toISOString().slice(0, 10);
  const want = args.filter((a) => /^[A-Za-z]{3}$/.test(a)).map((a) => a.toUpperCase());
  for (const f of dataFiles()) {
    const code = f.slice(0, 3);
    if (want.length && !want.includes(code)) continue;
    const cc = code.toLowerCase();
    const { awards } = JSON.parse(readFileSync(join(dataDir, f), 'utf8'));
    const list = expiringBetween(awards, today, until);
    const dir = join(root, 'dist', 'pack', `retender-radar-${cc}-${today}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `contracts-ending-${cc}.csv`), toCsv(list));
    writeFileSync(join(dir, `all-awards-${cc}.csv`), allAwardsCsv(awards));
    writeFileSync(join(dir, `incumbents-${cc}.csv`), incumbentsCsv(list));
    writeFileSync(join(dir, `buyers-${cc}.csv`), buyersCsv(list));
    writeFileSync(join(dir, 'README.txt'), readme({ code, today, until, awards, list }));
    console.error(`${code}: pack ${dir} (${list.length} ending, ${awards.length} awards)`);
  }
}

// Guard before publishing: every expected country present, none dropped more than --max-drop vs last week's stats.json.
//   radar.js check prev-stats.json site/stats.json [--max-drop 0.3] [--expect BEL,NLD,LUX,FRA,DEU]
function checkCmd() {
  const [prevPath, curPath] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
  const prev = prevPath && existsSync(prevPath) ? JSON.parse(readFileSync(prevPath, 'utf8')) : null;
  const cur = JSON.parse(readFileSync(curPath, 'utf8'));
  const expect = flag('expect', '').split(',').filter(Boolean);
  const errors = checkDrop(prev, cur, { maxDrop: Number(flag('max-drop', 0.3)), expect });
  for (const [code, c] of Object.entries(cur.countries)) {
    const p = prev?.countries?.[code];
    console.log(`${code}: ${c.notices} notices, ${c.ending} ending${p ? ` (last week ${p.notices} / ${p.ending})` : ' (no previous build)'}`);
  }
  if (errors.length) { for (const e of errors) console.log(`::error::${e}`); process.exit(1); }
  console.log(prev ? 'Drop check passed.' : 'No previous stats.json: first build, drop check skipped.');
}

function dataFiles() {
  return existsSync(dataDir) ? readdirSync(dataDir).filter((f) => /^[A-Z]{3}\.json$/.test(f)).sort() : [];
}

if (cmd === 'fetch') await fetchCmd();
else if (cmd === 'build') buildCmd();
else if (cmd === 'pack') packCmd();
else if (cmd === 'check') checkCmd();
else { console.error('usage: radar.js fetch BEL [NLD …] [--from 2023-10-25] | build [--months 18] [--today YYYY-MM-DD] [--base URL] [--pack-url URL{cc}] [--goatcounter CODE] | pack [BEL …] | check PREV_STATS CUR_STATS [--max-drop 0.3] [--expect BEL,NLD]'); process.exit(2); }
