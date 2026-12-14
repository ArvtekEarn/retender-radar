# Re-tender Radar

Public contracts in the EU whose term ends soon, with the buyer, the incumbent supplier and the awarded value, from
TED contract-award notices (eForms, since 25 Oct 2023). Static pages in English, French, Dutch and German, plus a CSV
and an iCalendar feed per country and CPV sector (each contract on its "start watching" date, 6 months before its
estimated end). Countries: Belgium, the Netherlands, Luxembourg, France, Germany.

```
npm test
node bin/radar.js fetch BEL NLD LUX FRA DEU   # writes data/ (git-ignored); FR+DE are ~290k notices, ~1 h
node bin/radar.js build --months 18 [--base URL] [--pack-url URL] [--goatcounter CODE]   # writes site/
node bin/radar.js pack BEL                     # country data pack in dist/pack/ (4 CSV + README)
python3 -I tools/check_end_dates.py data/BEL.json /tmp/xml 1   # spot-check end dates against the notice XML
```

Live: https://arvtekearn.github.io/retender-radar/ (how end dates are estimated: `method.html`).

`.github/workflows/refresh.yml` rebuilds the site every Monday 05:00 UTC (and on a code push or by hand), refuses to
publish if a country's pull is incomplete or dropped more than 30 % against last week (`radar.js check`), and
publishes it as a new commit on `gh-pages`. Would a full country spreadsheet be worth paying for to you?
[Open a "would pay" issue](../../issues/new?template=would-pay.yml): it is how interest is counted.

Data: TED, © European Union, reused under Commission Decision 2011/833/EU. End dates are estimates. Not affiliated
with the EU.
