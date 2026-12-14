// Contract award notices (TED eForms) → contracts with an estimated end date → "likely re-tendered soon".
// Pure logic. Reuses the TED helpers of projects/eu-tenders (one client for both projects).
import { pickLang, pickLangList, splitTitle, COUNTRY_NAMES, noticeUrl } from './ted-shared.js';

export const AWARD_FIELDS = [
  'publication-number', 'publication-date', 'notice-type', 'buyer-name', 'buyer-country', 'buyer-city',
  'classification-cpv', 'notice-title', 'title-proc', 'winner-name', 'winner-size', 'contract-conclusion-date',
  'duration-period-value-lot', 'duration-period-unit-lot', 'contract-duration-start-date-lot',
  'contract-duration-end-date-lot', 'renewal-maximum-lot', 'framework-agreement-lot', 'result-value-notice',
  'result-value-cur-notice', 'result-value-lot', 'procedure-identifier',
];

const ISO3 = /^[A-Z]{3}$/;
const ymd = (s) => String(s).replace(/-/g, '');

// eForms (structured end data) became mandatory on TED on 25 Oct 2023; older notices carry none of these fields.
export const EFORMS_START = '2023-10-25';

export function buildAwardQuery({ countries = [], cpvDivisions = [], from = EFORMS_START, to }) {
  const cs = countries.map((c) => String(c).toUpperCase()).filter((c) => ISO3.test(c));
  if (!cs.length) throw new Error('Give at least one ISO-3 country code (BEL, FRA, NLD…).');
  const parts = ['notice-type IN (can-standard can-social)', `buyer-country IN (${cs.join(' ')})`];
  const divs = cpvDivisions.map((d) => String(d).replace(/\D/g, '').slice(0, 2)).filter((d) => d.length === 2);
  if (divs.length) parts.push(`classification-cpv IN (${divs.map((d) => d.padEnd(8, '0')).join(' ')})`);
  parts.push(`publication-date>=${ymd(from)}`);
  if (to) parts.push(`publication-date<=${ymd(to)}`);
  return parts.join(' AND ');
}

const first = (v) => [].concat(v ?? [])[0];
const dateOnly = (s) => (s ? String(s).slice(0, 10) : null);
const validDate = (s) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null);

export function addPeriod(isoDate, value, unit) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return null;
  switch (unit) {
    case 'YEAR': d.setUTCFullYear(d.getUTCFullYear() + v); break;
    case 'MONTH': d.setUTCMonth(d.getUTCMonth() + v); break;
    case 'WEEK': d.setUTCDate(d.getUTCDate() + 7 * v); break;
    case 'DAY': d.setUTCDate(d.getUTCDate() + v); break;
    default: return null;
  }
  return d.toISOString().slice(0, 10);
}

// Best estimate of when the contract (all lots) ends.
// Order of trust: explicit end date > start/conclusion + duration (unit given) > same with the unit guessed.
// Returns { end, basis } or null. Renewals are not added: buyers usually re-tender at the end of the firm period
// or around it, and the maximum renewal count is reported separately.
export function estimateEnd(raw) {
  const ends = [].concat(raw['contract-duration-end-date-lot'] || []).map(dateOnly).map(validDate).filter(Boolean).sort();
  if (ends.length) return { end: ends[ends.length - 1], basis: 'end date in notice' };
  const starts = [].concat(raw['contract-duration-start-date-lot'] || []).map((x) => validDate(dateOnly(x)));
  const concl = validDate([].concat(raw['contract-conclusion-date'] || []).map(dateOnly).sort()[0]);
  const vals = [].concat(raw['duration-period-value-lot'] || []).map(Number);
  const units = [].concat(raw['duration-period-unit-lot'] || []).map((u) => String(u || '').toUpperCase());
  // One estimate per lot (start_i + duration_i, falling back on the first start, the conclusion date, the first
  // unit); the contract ends with its latest lot, as in the end-date branch.
  let best = null;
  for (let i = 0; i < vals.length; i++) {
    const val = vals[i];
    const start = starts[i] || starts[0] || concl;
    if (!start || !Number.isFinite(val) || val <= 0) continue;
    let unit = units[i] || units[0] || '';
    let basis = 'start + duration';
    if (!unit) {
      // Unit missing in a fraction of notices: small numbers are years (4 = 4 years), larger ones months (48).
      if (val <= 10) unit = 'YEAR'; else if (val <= 120) unit = 'MONTH'; else continue;
      basis = 'start + duration (unit guessed)';
    }
    const end = addPeriod(start, val, unit);
    // Absurd results (data entry errors like 480 months) are dropped.
    if (!end || Date.parse(end) - Date.parse(start) > 12 * 365.25 * 86400000) continue;
    if (!best || end > best.end) best = { end, basis };
  }
  return best;
}

function toNumber(v) {
  const n = parseFloat(String(v ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function awardValue(raw) {
  const total = toNumber(raw['result-value-notice']);
  const cur = first(raw['result-value-cur-notice']) || 'EUR';
  if (total) return { amount: total, currency: cur };
  const lots = [].concat(raw['result-value-lot'] || []).map(toNumber).filter(Boolean);
  return lots.length ? { amount: lots.reduce((a, b) => a + b, 0), currency: cur } : null;
}

const uniq = (a) => [...new Set(a.filter(Boolean))];
const cleanWinner = (s) => String(s).replace(/\s*-\s*Titulaire\s*\d+$/i, '').replace(/\s+/g, ' ').trim();

export function normalizeAward(raw) {
  const id = raw['publication-number'];
  const t = splitTitle(raw['notice-title']?.eng || '');
  const title = (pickLang(raw['title-proc']) || t.title || pickLang(raw['notice-title']) || id).replace(/​/g, '').trim();
  const est = estimateEnd(raw);
  const country = first(raw['buyer-country']) || '';
  const cpv = uniq([].concat(raw['classification-cpv'] || []));
  const fa = uniq([].concat(raw['framework-agreement-lot'] || []));
  const renewals = [].concat(raw['renewal-maximum-lot'] || []).map(Number).filter((n) => Number.isFinite(n));
  return {
    id,
    url: noticeUrl(id),
    title,
    cpvLabel: t.cpvLabel,
    cpv,
    division: cpv[0] ? cpv[0].slice(0, 2) : '',
    buyer: pickLang(raw['buyer-name']),
    city: pickLang(raw['buyer-city']),
    country,
    countryName: COUNTRY_NAMES[country] || country,
    winners: uniq(pickLangList(raw['winner-name']).map(cleanWinner)).slice(0, 12),
    smeWinner: [].concat(raw['winner-size'] || []).some((s) => /micro|small|medium|sme/i.test(String(s))),
    value: awardValue(raw),
    framework: fa.some((f) => f && f !== 'none'),
    maxRenewals: renewals.length ? Math.max(...renewals) : null,
    published: dateOnly(raw['publication-date']),
    end: est ? est.end : null,
    endBasis: est ? est.basis : null,
    procedureId: raw['procedure-identifier'] || null,
  };
}

// Contracts whose estimated end falls in [from, to] (ISO dates), soonest first.
// Several award notices of one procedure (lots awarded separately) are merged on procedure id.
export function expiringBetween(awards, from, to) {
  const byProc = new Map();
  for (const a of awards) {
    if (!a.end || a.end < from || a.end > to) continue;
    const key = a.procedureId || a.id;
    const prev = byProc.get(key);
    if (!prev) { byProc.set(key, { ...a, winners: [...a.winners] }); continue; }
    prev.winners = uniq([...prev.winners, ...a.winners]).slice(0, 12);
    if (a.end > prev.end) prev.end = a.end;
    if (a.value && (!prev.value || a.value.amount > prev.value.amount)) prev.value = a.value;
  }
  return [...byProc.values()].sort((x, y) => x.end.localeCompare(y.end) || x.id.localeCompare(y.id));
}

// Typical lead time: the new call is published 3–9 months before the old contract ends.
export function watchFrom(end, months = 6) {
  const d = new Date(`${end}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString().slice(0, 10);
}
