import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAwardQuery, estimateEnd, addPeriod, normalizeAward, expiringBetween, watchFrom } from '../src/awards.js';
import { fetchAwards } from '../src/fetch.js';

const FIX = JSON.parse(readFileSync(new URL('./fixtures/be-awards.json', import.meta.url)));

test('query: countries, CPV divisions, eForms start date', () => {
  const q = buildAwardQuery({ countries: ['bel', 'NLD'], cpvDivisions: ['72', '79000000', 'x'] });
  assert.equal(q, 'notice-type IN (can-standard can-social) AND buyer-country IN (BEL NLD) AND classification-cpv IN (72000000 79000000) AND publication-date>=20231025');
  assert.match(buildAwardQuery({ countries: ['LUX'], from: '2024-01-01', to: '2024-12-31' }), /publication-date>=20240101 AND publication-date<=20241231$/);
  assert.throws(() => buildAwardQuery({ countries: ['BE'] }), /ISO-3/);
});

test('addPeriod handles units and month ends', () => {
  assert.equal(addPeriod('2024-01-31', 1, 'MONTH'), '2024-03-02'); // JS rollover, acceptable for an estimate
  assert.equal(addPeriod('2024-02-29', 4, 'YEAR'), '2028-02-29');
  assert.equal(addPeriod('2024-01-01', 2, 'WEEK'), '2024-01-15');
  assert.equal(addPeriod('2024-01-01', 0, 'YEAR'), null);
  assert.equal(addPeriod('2024-01-01', 3, 'FORTNIGHT'), null);
});

test('estimateEnd: explicit end date wins, latest lot', () => {
  const r = estimateEnd({ 'contract-duration-end-date-lot': ['2025-12-31+01:00', '2027-06-30+02:00'], 'duration-period-value-lot': ['1'], 'duration-period-unit-lot': ['YEAR'], 'contract-conclusion-date': ['2024-01-01+01:00'] });
  assert.deepEqual(r, { end: '2027-06-30', basis: 'end date in notice' });
});

test('estimateEnd: start (or conclusion) + duration, unit guessed when missing', () => {
  assert.deepEqual(estimateEnd({ 'contract-duration-start-date-lot': ['2024-09-27+02:00'], 'contract-conclusion-date': ['2024-09-20+02:00'], 'duration-period-value-lot': ['4'] }),
    { end: '2028-09-27', basis: 'start + duration (unit guessed)' });
  assert.deepEqual(estimateEnd({ 'contract-conclusion-date': ['2024-05-24+02:00', '2024-05-06+02:00'], 'duration-period-value-lot': ['48'], 'duration-period-unit-lot': ['MONTH'] }),
    { end: '2028-05-06', basis: 'start + duration' });
  assert.equal(estimateEnd({ 'contract-conclusion-date': ['2024-05-24+02:00'] }), null);
  assert.equal(estimateEnd({ 'duration-period-value-lot': ['4'] }), null);
  assert.equal(estimateEnd({ 'contract-conclusion-date': ['2024-05-24'], 'duration-period-value-lot': ['500'], 'duration-period-unit-lot': ['MONTH'] }), null);
});

test('estimateEnd: latest lot when lots have different durations (FR 342558-2024: 46, 22, 22 months)', () => {
  const raw = { 'contract-duration-start-date-lot': ['2024-07-01+02:00', '2024-07-01+02:00', '2024-07-01+02:00'], 'duration-period-value-lot': ['22', '46', '22'], 'duration-period-unit-lot': ['MONTH', 'MONTH', 'MONTH'] };
  assert.deepEqual(estimateEnd(raw), { end: '2028-05-01', basis: 'start + duration' });
  assert.deepEqual(estimateEnd({ 'contract-conclusion-date': ['2024-01-10'], 'duration-period-value-lot': ['6', '2'], 'duration-period-unit-lot': ['MONTH', 'YEAR'] }),
    { end: '2026-01-10', basis: 'start + duration' });
});

test('normalizeAward on real BE notices', () => {
  const all = FIX.notices.map(normalizeAward);
  assert.equal(all.length, FIX.notices.length);
  const varda = all.find((a) => a.id === '589037-2024');
  assert.equal(varda.buyer, 'Antwerpen');
  assert.deepEqual(varda.winners, ['VARDA']);
  assert.equal(varda.end, '2028-09-27');
  assert.equal(varda.framework, true);
  assert.equal(varda.division, '50');
  assert.equal(varda.countryName, 'Belgium');
  assert.match(varda.url, /ted\.europa\.eu\/en\/notice\/-\/detail\/589037-2024/);
  for (const a of all) {
    assert.ok(a.id && a.title, 'id and title');
    if (a.end) assert.match(a.end, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.ok(all.filter((a) => a.end).length >= 5, 'a useful share of real notices gets an end date');
});

test('winner cleanup strips "- Titulaire n"', () => {
  const a = normalizeAward({ 'publication-number': '1-2024', 'winner-name': { fra: ['NY RESTAURATION - Titulaire 1', 'SARL X - Titulaire 2', 'SARL X'] } });
  assert.deepEqual(a.winners, ['NY RESTAURATION', 'SARL X']);
});

test('expiringBetween filters the window, merges lots of one procedure, sorts by end', () => {
  const mk = (id, end, proc, winners, amount) => ({ id, end, procedureId: proc, winners, value: amount ? { amount, currency: 'EUR' } : null });
  const list = expiringBetween([
    mk('a', '2027-05-01', 'P1', ['A'], 100), mk('b', '2027-07-01', 'P1', ['B'], 300), mk('c', '2027-02-01', null, ['C']),
    mk('d', '2026-01-01', 'P2', ['D']), mk('e', null, 'P3', ['E']), mk('f', '2029-01-01', 'P4', ['F']),
  ], '2026-12-14', '2028-06-14');
  assert.deepEqual(list.map((r) => r.id), ['c', 'a']);
  assert.equal(list[1].end, '2027-07-01');
  assert.deepEqual(list[1].winners, ['A', 'B']);
  assert.equal(list[1].value.amount, 300);
});

test('watchFrom is 6 months before', () => {
  assert.equal(watchFrom('2027-09-30'), '2027-03-30');
  assert.equal(watchFrom('2027-09-30', 3), '2027-06-30');
});

test('fetchAwards follows iteration tokens and stops', async () => {
  const calls = [];
  const pages = [
    { totalNoticeCount: 3, notices: FIX.notices.slice(0, 2), iterationNextToken: 'T1' },
    { totalNoticeCount: 3, notices: FIX.notices.slice(2, 3), iterationNextToken: null },
  ];
  const fetchJson = async (url, init) => { calls.push(JSON.parse(init.body)); return pages[calls.length - 1]; };
  const res = await fetchAwards({ countries: ['BEL'] }, { fetchJson, sleep: async () => {}, pauseMs: 0 });
  assert.equal(res.awards.length, 3);
  assert.equal(res.total, 3);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].paginationMode, 'ITERATION');
  assert.equal(calls[0].iterationNextToken, undefined);
  assert.equal(calls[1].iterationNextToken, 'T1');
});

test('fetchAwards retries a 429 then succeeds', async () => {
  let n = 0;
  const fetchJson = async () => { n++; if (n === 1) throw Object.assign(new Error('429'), { status: 429 }); return { totalNoticeCount: 1, notices: FIX.notices.slice(0, 1) }; };
  const res = await fetchAwards({ countries: ['BEL'] }, { fetchJson, sleep: async () => {}, pauseMs: 0 });
  assert.equal(res.awards.length, 1);
  assert.equal(n, 2);
});
