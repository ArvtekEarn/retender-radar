import test from 'node:test';
import assert from 'node:assert/strict';
import { allAwardsCsv, incumbentsCsv, buyersCsv, readme, AWARD_HEADER } from '../src/pack.js';

const base = { url: 'u', city: 'Gent', country: 'BEL', framework: false, maxRenewals: null, cpv: ['45000000'], division: '45',
  endBasis: 'end date in notice', procedureId: null, published: '2024-01-02' };
const rows = [
  { ...base, id: '1-2024', title: 'A', buyer: 'Stad Gent', winners: ['Acme', 'Beta'], value: { amount: 100, currency: 'EUR' }, end: '2027-05-01' },
  { ...base, id: '2-2024', title: 'B', buyer: 'Stad Gent', winners: ['Acme'], value: { amount: 50, currency: 'EUR' }, end: '2027-02-01' },
  { ...base, id: '3-2024', title: 'C', buyer: 'Brussel', winners: [], value: null, end: '2027-09-01', division: '72' },
];

test('incumbent index: counts, EUR sum, next end, buyers', () => {
  const lines = incumbentsCsv(rows).replace(/^﻿/, '').trim().split('\r\n');
  assert.equal(lines[0], 'incumbent,contracts_ending,awarded_value_eur,next_end,watch_from,buyers,sectors');
  assert.equal(lines[1], 'Acme,2,150,2027-02-01,2026-08-01,Stad Gent,45 Construction work');
  assert.equal(lines.length, 3);
});

test('buyer index and full award history', () => {
  const b = buyersCsv(rows).trim().split('\r\n');
  assert.ok(b[1].startsWith('Stad Gent,Gent,2,150,2027-02-01'));
  const a = allAwardsCsv([...rows, { ...base, id: '0-2023', published: '2023-11-01', title: 'old', buyer: 'X', winners: [], value: null, end: null, endBasis: null }]).trim().split('\r\n');
  assert.equal(a[0].replace(/^﻿/, ''), AWARD_HEADER.join(','));
  assert.ok(a[1].startsWith('2023-11-01,,old'));
  assert.equal(a.length, 5);
});

test('readme names the counts', () => {
  const t = readme({ code: 'BEL', today: '2026-12-14', until: '2028-06-14', awards: rows, list: rows });
  assert.ok(t.includes('3 contracts ending between 2026-12-14 and 2028-06-14'));
  assert.ok(t.includes('2011/833/EU'));
});
