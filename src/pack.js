// The paid country data pack (Gumroad, one-off): what the free pages don't give in one file.
//   contracts-ending-<cc>.csv   every sector, contracts ending in the window (the free site splits it by sector)
//   all-awards-<cc>.csv         every award notice since eForms (25 Oct 2023), with its end estimate: history
//   incumbents-<cc>.csv         supplier → contracts ending in the window, total awarded value, buyers, sectors, next end
//   buyers-<cc>.csv             buyer → contracts ending, value, incumbents, next end
//   README.txt                  columns, method, limits, licence
import { toCsv, CSV_HEADER, sectorLabel } from './render.js';
import { watchFrom } from './awards.js';
import { countryName } from './i18n.js';

const cell = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (header, rows) => '﻿' + [header.join(','), ...rows.map((r) => r.map(cell).join(','))].join('\r\n') + '\r\n';
const eur = (r) => (r.value && (r.value.currency || 'EUR') === 'EUR' ? r.value.amount : 0);

export const AWARD_HEADER = ['published', 'estimated_end', 'title', 'buyer', 'city', 'incumbents', 'value', 'currency', 'framework',
  'max_renewals', 'cpv', 'sector', 'end_basis', 'procedure_id', 'award_notice', 'url'];

export function allAwardsCsv(awards) {
  const rows = [...awards].sort((a, b) => (a.published || '').localeCompare(b.published || '') || a.id.localeCompare(b.id))
    .map((a) => [a.published, a.end || '', a.title, a.buyer, a.city, a.winners.join(' | '), a.value ? Math.round(a.value.amount) : '',
      a.value ? a.value.currency : '', a.framework ? 'yes' : 'no', a.maxRenewals ?? '', a.cpv.join(' '), a.division ? sectorLabel(a.division) : '',
      a.endBasis || '', a.procedureId || '', a.id, a.url]);
  return csv(AWARD_HEADER, rows);
}

function index(list, keyOf) {
  const m = new Map();
  for (const r of list) {
    for (const k of [].concat(keyOf(r)).filter(Boolean)) {
      if (!m.has(k)) m.set(k, { name: k, n: 0, eur: 0, next: r.end, sectors: new Set(), rows: [] });
      const e = m.get(k);
      e.n += 1; e.eur += eur(r); if (r.end < e.next) e.next = r.end;
      if (r.division) e.sectors.add(r.division);
      e.rows.push(r);
    }
  }
  return [...m.values()].sort((a, b) => b.n - a.n || b.eur - a.eur || a.name.localeCompare(b.name));
}

export function incumbentsCsv(list) {
  const rows = index(list, (r) => r.winners).map((e) => [e.name, e.n, Math.round(e.eur), e.next, watchFrom(e.next),
    [...new Set(e.rows.map((r) => r.buyer))].slice(0, 10).join(' | '), [...e.sectors].sort().map((d) => `${d} ${sectorLabel(d)}`).join(' | ')]);
  return csv(['incumbent', 'contracts_ending', 'awarded_value_eur', 'next_end', 'watch_from', 'buyers', 'sectors'], rows);
}

export function buyersCsv(list) {
  const rows = index(list, (r) => r.buyer).map((e) => [e.name, e.rows[0].city || '', e.n, Math.round(e.eur), e.next, watchFrom(e.next),
    [...new Set(e.rows.flatMap((r) => r.winners))].slice(0, 10).join(' | '), [...e.sectors].sort().map((d) => `${d} ${sectorLabel(d)}`).join(' | ')]);
  return csv(['buyer', 'city', 'contracts_ending', 'awarded_value_eur', 'next_end', 'watch_from', 'incumbents', 'sectors'], rows);
}

export function readme({ code, today, until, awards, list }) {
  const name = countryName(code);
  const withInc = list.filter((r) => r.winners.length).length;
  const withVal = list.filter((r) => r.value).length;
  return `Re-tender Radar: ${name} data pack, snapshot of ${today}
=====================================================

Public contracts awarded in ${name} and published on TED (the EU's Tenders Electronic Daily), with an estimate of when
each one ends, the buyer and the supplier that holds it now. Use it to see which contracts will be re-tendered and
prepare before the new call is published (buyers usually publish it 3 to 9 months before the end).

FILES (CSV, UTF-8 with BOM: opens in Excel, LibreOffice, Google Sheets, Numbers)
- contracts-ending-${code.toLowerCase()}.csv  ${list.length} contracts ending between ${today} and ${until}, all sectors.
                                ${withInc} name the incumbent, ${withVal} give the awarded value.
- all-awards-${code.toLowerCase()}.csv        every award notice since 25 Oct 2023 (${awards.length}), one row per notice, with the
                                end estimate when the notice allows one: who won what, from whom, for how much.
- incumbents-${code.toLowerCase()}.csv        one row per supplier holding contracts that end in the window: how many,
                                total awarded value (EUR), next end date, its buyers and sectors.
- buyers-${code.toLowerCase()}.csv            one row per buyer: contracts ending, value, current suppliers, next end date.

COLUMNS (contracts-ending)
${CSV_HEADER.join(', ')}
- estimated_end: the latest end date of the contract's lots, or start (or conclusion) date + duration.
- watch_from: 6 months before estimated_end.
- end_basis: "end date in notice", "start + duration", or "start + duration (unit guessed)" when TED omits the unit
  (small numbers read as years, larger ones as months).
- framework: framework agreement. max_renewals: maximum renewals announced (not added to the end date).
- award_notice / url: the TED notice. Check it before you act.

METHOD AND LIMITS
- Source: TED award notices (eForms, mandatory since 25 Oct 2023) through the TED Search API. Contracts awarded only
  under the national threshold are not on TED. Notices without any end, start or duration data are left out of
  contracts-ending (they are in all-awards with an empty estimated_end).
- Lots of one procedure are merged in contracts-ending (latest end, all winners, largest value).
- Values are as published; awarded_value_eur sums EUR values only. Framework agreements often publish their ceiling,
  not what is spent, and TED has some typos: sort by value with care and open the notice.
- An estimate is an estimate: renewals, extensions and early terminations are not visible in the award notice.

LICENCE
Data: TED, (c) European Union, reused under Commission Decision 2011/833/EU. This compilation is for your own use and
your organisation's; please don't resell the files as they are.
Questions: reply to your receipt email.
`;
}
