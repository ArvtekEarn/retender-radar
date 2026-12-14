// Publish guard: compares this build's stats.json with last week's.
export function checkDrop(prev, cur, { maxDrop = 0.3, expect = [] } = {}) {
  const errors = [];
  for (const code of expect) if (!cur.countries?.[code]) errors.push(`${code}: missing from this build`);
  for (const [code, c] of Object.entries(cur.countries || {})) {
    if (!c.notices) { errors.push(`${code}: 0 award notices`); continue; }
    const p = prev?.countries?.[code];
    if (!p) continue;
    for (const k of ['notices', 'ending']) {
      if (p[k] > 0 && c[k] < (1 - maxDrop) * p[k]) errors.push(`${code}: ${k} ${p[k]} → ${c[k]} (−${Math.round(100 * (1 - c[k] / p[k]))} %, limit ${Math.round(100 * maxDrop)} %)`);
    }
  }
  return errors;
}
