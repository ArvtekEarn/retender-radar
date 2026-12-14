import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDrop } from '../src/check.js';
import { renderMethod, renderCountry, offer } from '../src/render.js';
import { payUrl } from '../src/method.js';

const st = (o) => ({ countries: Object.fromEntries(Object.entries(o).map(([k, [n, e]]) => [k, { notices: n, ending: e }])) });

test('drop check: passes normal growth, first build and small dips', () => {
  assert.deepEqual(checkDrop(null, st({ BEL: [100, 10] })), []);
  assert.deepEqual(checkDrop(st({ BEL: [100, 10] }), st({ BEL: [110, 8] })), []);
});

test('drop check: fails on > 30 % drop, missing country or empty pull', () => {
  const e = checkDrop(st({ BEL: [100, 10], NLD: [50, 5] }), st({ BEL: [60, 10], NLD: [0, 0] }), { expect: ['BEL', 'NLD', 'DEU'] });
  assert.equal(e.length, 3);
  assert.match(e.join('\n'), /DEU: missing/);
  assert.match(e.join('\n'), /BEL: notices 100 → 60/);
  assert.match(e.join('\n'), /NLD: 0 award notices/);
});

test('method page in each language, with caveats and canonical', () => {
  for (const lang of ['en', 'fr', 'nl', 'de']) {
    const h = renderMethod({ lang, base: 'https://x.test/r/' });
    assert.match(h, new RegExp(`<html lang="${lang}"`));
    assert.match(h, /max_renewals/);
    assert.match(h, new RegExp(`rel="canonical" href="https://x.test/r/${lang === 'en' ? '' : lang + '/'}method.html"`));
    assert.match(h, /2011\/833/);
  }
});

test('no pack URL: free would-pay signal, no price, links a prefilled issue', () => {
  const o = offer('en', 'BEL', '', 'ArvtekEarn/retender-radar');
  assert.match(o, /issues\/new\?template=would-pay\.yml&amp;labels=would-pay&amp;title=Would%20pay%3A%20full%20BEL%20country%20CSV/);
  assert.doesNotMatch(o, /€|\bEUR\b|\$/);
  assert.match(payUrl('o/r', 'NLD'), /^https:\/\/github\.com\/o\/r\/issues\/new/);
  const page = renderCountry({ code: 'FRA', name: 'France', count: 1 }, [], { generated: '2026-12-14', lang: 'fr' });
  assert.match(page, /CSV complet du pays/);
  assert.match(page, /fr\/method\.html|method\.html/);
});
