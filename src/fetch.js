// Pull all award notices for a query from TED (ITERATION pagination, 250 per page), politely.
import { tedSearch, Budget } from './ted-shared.js';
import { AWARD_FIELDS, buildAwardQuery, normalizeAward } from './awards.js';

export async function fetchAwards(opts, { fetchJson, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), pauseMs = 700, maxPages = 2000, onPage } = {}) {
  const query = buildAwardQuery(opts);
  const out = [];
  let token = null;
  let total = null;
  for (let page = 0; page < maxPages; page++) {
    const body = { query, fields: AWARD_FIELDS, limit: 250, paginationMode: 'ITERATION' };
    if (token) body.iterationNextToken = token;
    // Generous budget per page: a bulk pull may meet several 429s.
    const res = await tedSearch(body, { fetchJson, budget: new Budget({ ms: 180000, maxCalls: 8 }), sleep, retries: 5 });
    if (total == null) total = res.totalNoticeCount ?? null;
    const notices = res.notices || [];
    for (const n of notices) out.push(normalizeAward(n));
    if (onPage) onPage({ page, got: out.length, total });
    token = res.iterationNextToken;
    if (!token || !notices.length) break;
    await sleep(pauseMs);
  }
  return { query, total, awards: out };
}

export async function fetchJsonNode(url, init) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal });
    const text = await r.text();
    if (!r.ok) {
      let msg = text.slice(0, 300);
      try { msg = JSON.parse(text).message || msg; } catch { /* keep text */ }
      throw Object.assign(new Error(`TED HTTP ${r.status}: ${msg}`), { status: r.status });
    }
    return JSON.parse(text);
  } finally { clearTimeout(timer); }
}
