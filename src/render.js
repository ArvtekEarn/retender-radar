// Outputs: CSV, iCalendar feed, static HTML pages. Pure functions (strings in, strings out).
import { formatMoney } from './ted-shared.js';
import { divisionLabel } from './cpv-divisions.js';
import { LANGS, LANG_NAMES, T, CPV_I18N, countryName, countryIn, money, num, longDate } from './i18n.js';
import { watchFrom } from './awards.js';
import { M, payUrl, DEFAULT_REPO } from './method.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- CSV (RFC 4180, ; would confuse BE/FR Excel less but , is the standard; we add a UTF-8 BOM for Excel) ----
const csvCell = (v) => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const CSV_HEADER = ['estimated_end', 'watch_from', 'title', 'buyer', 'city', 'country', 'incumbents', 'value', 'currency',
  'framework', 'max_renewals', 'cpv', 'end_basis', 'award_notice', 'url'];
export function toCsv(rows) {
  const lines = [CSV_HEADER.join(',')];
  for (const r of rows) {
    lines.push([r.end, watchFrom(r.end), r.title, r.buyer, r.city, r.country, r.winners.join(' | '),
      r.value ? Math.round(r.value.amount) : '', r.value ? r.value.currency : '', r.framework ? 'yes' : 'no',
      r.maxRenewals ?? '', r.cpv.join(' '), r.endBasis, r.id, r.url].map(csvCell).join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

// ---- iCalendar (RFC 5545): one all-day event per contract on the "start watching" date ----
const icsText = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
export function foldLine(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const parts = [];
  let cur = '';
  let curLen = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch, 'utf8');
    const limit = parts.length ? 74 : 75; // continuation lines start with a space
    if (curLen + n > limit) { parts.push(cur); cur = ''; curLen = 0; }
    cur += ch; curLen += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}
const icsDate = (iso) => iso.replace(/-/g, '');
const nextDay = (iso) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

export function toIcs(rows, { name = 'Re-tender Radar', stamp = '20261214T000000Z' } = {}) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ArvtekEarn//Re-tender Radar//EN', 'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${icsText(name)}`];
  for (const r of rows) {
    const w = watchFrom(r.end);
    const desc = [`Contract ends (estimate): ${r.end} (${r.endBasis})`, `Buyer: ${r.buyer}${r.city ? `, ${r.city}` : ''}`,
      `Incumbent: ${r.winners.join(', ') || 'not published'}`, r.value ? `Awarded value: ${formatMoney(r.value)}` : '',
      r.framework ? 'Framework agreement' : '', `Award notice: ${r.url}`].filter(Boolean).join('\n');
    out.push('BEGIN:VEVENT', `UID:${r.id}@retender-radar`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${icsDate(w)}`,
      `DTEND;VALUE=DATE:${icsDate(nextDay(w))}`, `SUMMARY:${icsText(`Watch for re-tender: ${r.title}`.slice(0, 200))}`,
      `DESCRIPTION:${icsText(desc)}`, `URL:${r.url}`, 'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.map(foldLine).join('\r\n') + '\r\n';
}

// ---- HTML: one page per language (en at the root, fr/ nl/ de/ below), hreflang alternates, canonical ----
// CSV and .ics files are language-neutral and live once under /<cc>/.
export const DEFAULT_BASE = 'https://arvtekearn.github.io/retender-radar/';
export const MAX_ROWS = 300; // per sector page; the CSV and the .ics feed hold every contract

export const sectorLabel = (code, lang = 'en') => (lang === 'en' ? divisionLabel(code) : CPV_I18N[code]?.[lang] || divisionLabel(code));
export const pagePath = (lang, rel) => (lang === 'en' ? rel : `${lang}/${rel}`);
const upTo = (path) => '../'.repeat(path.split('/').length - 1);
// "IT services" stays as is inside a sentence, "Construction work" becomes "construction work".
const lowerFirst = (s) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

// analytics: GoatCounter site code (free, no cookies, no banner); empty = no script. Feed links carry
// data-goatcounter-click so .ics subscriptions and CSV downloads are counted as events.
let ANALYTICS = '';
export const setAnalytics = (code) => { ANALYTICS = String(code || '').replace(/[^a-z0-9-]/gi, ''); };

function page({ lang, rel, title, desc, body, base = DEFAULT_BASE, langs = LANGS }) {
  const t = T[lang];
  const path = pagePath(lang, rel);
  const up = upTo(path);
  const alt = langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(base + pagePath(l, rel))}">`).join('\n');
  const switcher = langs.map((l) => (l === lang ? `<b>${l.toUpperCase()}</b>`
    : `<a href="${esc(up + pagePath(l, rel))}" hreflang="${l}" lang="${l}" title="${esc(LANG_NAMES[l])}">${l.toUpperCase()}</a>`)).join(' ');
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(base + path)}">
${alt}
<link rel="alternate" hreflang="x-default" href="${esc(base + rel)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="stylesheet" href="${up}style.css">${ANALYTICS ? `\n<script data-goatcounter="https://${ANALYTICS}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : ''}</head><body>
<header><a href="${esc(up + pagePath(lang, 'index.html'))}">${esc(t.brand)}</a> · ${esc(t.tagline)}<span class="lang">${switcher}</span></header>
<main>${body}</main>
<footer>${t.footer} <a href="${esc(up + pagePath(lang, 'method.html'))}">${esc(M[lang].methodLink)}</a>.</footer>
<script data-counter="retender-radar">/* anonymous page-load count: no cookie, no id, no page URL */try{fetch('https://abacus.jasoncameron.dev/hit/arvtekearn-pages/retender-radar',{mode:'no-cors',credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer'}).catch(function(){})}catch(e){}</script></body></html>
`;
}

export const STYLE = `body{font:15px/1.45 system-ui,sans-serif;margin:0;color:#1b1f24}header{background:#123;color:#fff;padding:10px 16px}
header a{color:#fff;font-weight:600}header .lang{float:right}header .lang a{font-weight:400;margin-left:6px}header .lang b{margin-left:6px}
main{max-width:1100px;margin:0 auto;padding:16px}table{border-collapse:collapse;width:100%}
td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top;font-size:14px}th{background:#f3f5f7}
.muted{color:#667}footer{color:#667;font-size:12px;padding:16px;max-width:1100px;margin:0 auto}a{color:#0b5cad}
.dl a{margin-right:12px}.intro{max-width:60em}.pack{background:#f3f7fb;border-left:3px solid #0b5cad;padding:8px 12px}`;

function top(list, key, k = 3) {
  const m = new Map();
  for (const r of list) for (const v of [].concat(key(r)).filter(Boolean)) m.set(v, (m.get(v) || 0) + 1);
  return [...m.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k);
}
const topLine = (label, pairs) => (pairs.length ? `<p>${esc(label)} ${pairs.map(([n, c]) => `${esc(n)} (${c})`).join(', ')}.</p>` : '');

// opts: { generated, until, lang, base, packUrl }
export function renderIndex(countries, { generated, until = generated, lang = 'en', base } = {}) {
  const t = T[lang];
  const total = countries.reduce((s, c) => s + c.count, 0);
  const rows = countries.map((c) => `<tr><td><a href="${esc(c.code.toLowerCase())}/index.html">${esc(countryName(c.code, lang))}</a></td><td>${num(c.count, lang)}</td></tr>`).join('');
  return page({ lang, base, rel: 'index.html', title: t.homeTitle, desc: t.homeDesc(num(total, lang), longDate(until, lang)), body: `
<h1>${esc(t.homeH1)}</h1>
<p class="intro">${esc(t.homeIntro)}</p>
<table><tr><th>${esc(t.country)}</th><th>${esc(t.contracts)}</th></tr>${rows}</table>
<p class="muted">${esc(t.updated(longDate(generated, lang)))}</p>` });
}

export function renderCountry(c, divisions, { generated, until = generated, lang = 'en', base, list = [], packUrl, repo } = {}) {
  const t = T[lang];
  const cIn = countryIn(c.code, lang);
  const cc = c.code.toLowerCase();
  const up = upTo(pagePath(lang, `${cc}/index.html`));
  // No total value: framework ceilings and typos in TED (a €1.3 bn care-home build) make sums misleading.
  const v = '';
  const rows = divisions.map((d) => `<tr><td>${esc(d.code)}</td><td><a href="${esc(d.code)}.html">${esc(sectorLabel(d.code, lang))}</a></td><td>${num(d.count, lang)}</td>
<td class="dl"><a href="${up}${cc}/${esc(d.code)}.ics" data-goatcounter-click="ics-${cc}-${esc(d.code)}">${esc(t.calendar)}</a><a href="${up}${cc}/${esc(d.code)}.csv" data-goatcounter-click="csv-${cc}-${esc(d.code)}">CSV</a></td></tr>`).join('');
  const pack = offer(lang, c.code, packUrl, repo);
  return page({ lang, base, rel: `${cc}/index.html`, title: t.countryTitle(cIn), desc: t.countryDesc(cIn, num(c.count, lang), longDate(until, lang)), body: `
<h1>${esc(t.countryH1(cIn))}</h1>
<p class="intro">${esc(t.countryIntro(cIn, num(c.count, lang), v, longDate(until, lang)))}</p>
${topLine(t.topBuyers, top(list, (r) => r.buyer))}
${pack}
<table><tr><th>${esc(t.cpv)}</th><th>${esc(t.sector)}</th><th>${esc(t.contracts)}</th><th>${esc(t.feeds)}</th></tr>${rows}</table>
<p class="muted">${esc(t.feedNote)} ${esc(t.updated(longDate(generated, lang)))}</p>` });
}

export function renderDivision(c, code, list, { generated, until, lang = 'en', base, packUrl, repo } = {}) {
  const t = T[lang];
  const cIn = countryIn(c.code, lang);
  const cc = c.code.toLowerCase();
  const s = sectorLabel(code, lang);
  const up = upTo(pagePath(lang, `${cc}/${code}.html`));
  const last = until || (list.length ? list[list.length - 1].end : generated);
  const first = list.length ? list[0].end : generated;
  // No total value: framework ceilings and typos in TED (a €1.3 bn care-home build) make sums misleading.
  const v = '';
  const shown = list.slice(0, MAX_ROWS);
  const rows = shown.map((r) => `<tr><td>${esc(r.end)}<br><span class="muted">${esc(t.watchFrom)} ${esc(watchFrom(r.end))}</span></td>
<td><a href="${esc(r.url)}">${esc(r.title)}</a>${r.framework ? ` <span class="muted">(${esc(t.framework)})</span>` : ''}</td>
<td>${esc(r.buyer)}${r.city ? `<br><span class="muted">${esc(r.city)}</span>` : ''}</td><td>${esc(r.winners.join(', ') || '—')}</td>
<td>${esc(money(r.value, lang) || '—')}</td></tr>`).join('');
  const pack = offer(lang, c.code, packUrl, repo);
  return page({ lang, base, rel: `${cc}/${code}.html`, title: t.divTitle(s, cIn), desc: t.divDesc(lang === 'en' || lang === 'nl' ? lowerFirst(s) : s, cIn, num(list.length, lang), longDate(last, lang)), body: `
<h1>${esc(t.divH1(s, cIn))}</h1>
<p class="intro">${esc(t.divIntro(lang === 'en' || lang === 'nl' ? lowerFirst(s) : s, cIn, num(list.length, lang), longDate(first, lang), longDate(last, lang), v))}</p>
${topLine(t.topBuyers, top(list, (r) => r.buyer))}${topLine(t.topIncumbents, top(list, (r) => r.winners))}
<p class="dl"><a href="${up}${cc}/${esc(code)}.ics" data-goatcounter-click="ics-${cc}-${esc(code)}">${esc(t.subscribe)}</a><a href="${up}${cc}/${esc(code)}.csv" data-goatcounter-click="csv-${cc}-${esc(code)}">${esc(t.downloadCsv)}</a></p>
${pack}
<table><tr><th>${esc(t.ends)}</th><th>${esc(t.contract)}</th><th>${esc(t.buyer)}</th><th>${esc(t.incumbent)}</th><th>${esc(t.value)}</th></tr>${rows}</table>
<p class="muted">${esc(list.length > shown.length ? t.shown(num(shown.length, lang), num(list.length, lang)) : t.count(num(list.length, lang)))} ${esc(t.updated(longDate(generated, lang)))}</p>` });
}

// Paid pack link once it is on sale; until then a free "I'd pay" signal (prefilled GitHub issue, label would-pay).
export function offer(lang, code, packUrl, repo = DEFAULT_REPO) {
  const t = T[lang]; const m = M[lang]; const cIn = countryIn(code, lang); const cc = code.toLowerCase();
  if (packUrl) return `<p class="pack">${esc(t.packCta(cIn))} <a href="${esc(packUrl)}" data-goatcounter-click="pack-${cc}">${esc(t.packLink)}</a></p>`;
  return `<p class="pack">${esc(m.payCta(cIn))} <a href="${esc(payUrl(repo, code))}" rel="nofollow" data-goatcounter-click="pay-${cc}">${esc(m.payLink)}</a> <span class="muted">${esc(m.payNote)}</span></p>`;
}

export function renderMethod({ lang = 'en', base } = {}) {
  const m = M[lang];
  return page({ lang, base, rel: 'method.html', title: m.title, desc: m.desc, body: `\n<h1>${esc(m.h1)}</h1>\n<div class="intro">${m.body}</div>` });
}

export function renderSitemap(paths, { base = DEFAULT_BASE, lastmod } = {}) {
  const urls = paths.map((p) => `<url><loc>${esc(base + p)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
export const robots = (base = DEFAULT_BASE) => `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`;
