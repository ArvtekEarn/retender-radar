#!/usr/bin/env python3
"""Spot-check end estimates against the notice XML on TED (independent re-reading of cac:PlannedPeriod).
For a country, picks N notices ending in the window per end_basis (deterministic), downloads each XML into a
scratch dir and prints our estimate next to the XML's own dates.
    python3 -I tools/check_end_dates.py data/FRA.json /tmp/xml [N=1] [today=2026-12-14]"""
import json, re, sys, os, hashlib, urllib.request, datetime as dt

data, scratch = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 1
today = sys.argv[4] if len(sys.argv) > 4 else "2026-12-14"
until = str(int(today[:4]) + 1) + "-" + {"12": "06"}.get(today[5:7], today[5:7]) + today[7:]  # ~18 months
until = "2028-06-14" if today == "2026-12-14" else until
os.makedirs(scratch, exist_ok=True)
aw = [a for a in json.load(open(data))["awards"] if a.get("end") and today <= a["end"] <= until]
key = lambda a: hashlib.sha1(a["id"].encode()).hexdigest()

def add(d, v, unit):
    y, m, day = map(int, d.split("-")); v = int(float(v))
    if unit == "YEAR": y += v
    elif unit == "MONTH":
        m += v; y += (m - 1) // 12; m = (m - 1) % 12 + 1
    elif unit in ("DAY", "WEEK"):
        return (dt.date(y, m, day) + dt.timedelta(days=v * (7 if unit == "WEEK" else 1))).isoformat()
    import calendar
    day = min(day, calendar.monthrange(y, m)[1])
    return dt.date(y, m, day).isoformat()

def from_xml(s):
    ends, derived, raw = [], [], []
    concl = sorted(x[:10] for x in re.findall(r"<efac:SettledContract>.*?<cbc:IssueDate>([^<]+)", s, re.S))
    for p in re.findall(r"<cac:PlannedPeriod>(.*?)</cac:PlannedPeriod>", s, re.S):
        raw.append(re.sub(r"\s+", " ", p))
        e = re.search(r"<cbc:EndDate>([^<]{10})", p)
        st = re.search(r"<cbc:StartDate>([^<]{10})", p)
        du = re.search(r'<cbc:DurationMeasure unitCode="(\w+)">([\d.]+)', p)
        if e: ends.append(e.group(1))
        elif du and (st or concl):
            derived.append(add(st.group(1) if st else concl[0], du.group(2), du.group(1)))
    return (max(ends) if ends else (max(derived) if derived else None)), raw, concl

for basis in ("end date in notice", "start + duration", "start + duration (unit guessed)"):
    for a in sorted([a for a in aw if a["endBasis"] == basis], key=key)[:n]:
        path = os.path.join(scratch, a["id"] + ".xml")
        if not os.path.exists(path):
            urllib.request.urlretrieve(f"https://ted.europa.eu/en/notice/{a['id']}/xml", path)
        x, raw, concl = from_xml(open(path, encoding="utf-8").read())
        ok = "MATCH" if x == a["end"] else "DIFF"
        print(f"{ok} {a['id']} [{basis}] ours={a['end']} xml={x} conclusion={concl[:1]} | {a['title'][:60]}")
        for r in raw[:3]: print("     ", r[:200])
