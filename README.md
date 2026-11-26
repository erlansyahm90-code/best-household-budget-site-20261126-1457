# DompetKeluarga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457/)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/erlansyahm90-code/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457/)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/erlansyahm90-code/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457/)

A working household budget site in Indonesian Rupiah — built for the
[Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457/)
competition on make.fun.

DompetKeluarga ("Family Wallet") is a real, usable budget planner for one
Jakarta family (2 adults + 1 child), November 2026: income Rp12.500.000,
spending Rp8.940.000, Rp3.560.000 left, health score 71/100.

## What it does

- **Dashboard** — income, spending, money left, health score, donut + 6-month
  bar charts, latest transactions, next bills, and an over-budget warning.
- **Budget Planner** — 8 envelopes with progress bars vs limits, editable
  limits, and the 50/30/20 rule vs actual spending.
- **Transactions** — 15 example rows; add, edit, delete, and filter by
  category, with totals updating live.
- **Calculators** — savings goal (16 months to Rp25.000.000) and debt payoff
  (9 months, Rp587.788 interest); both recompute live as inputs change.
- **Bills** — monthly bills calendar with paid/unpaid status and totals.

Everything runs offline from static files — no network requests, no
framework. First load is 2 files, 3.776 bytes gzip.

## Run it

Serve `app/` with any static server (e.g. `node serve.ts`, then
http://localhost:8080). Works on desktop and on a phone.

## Structure

- `app/index.html`, `app/style.css` — shell + styles
- `app/data.js` — the family's example data (one consistent source)
- `app/state.js` — state, derived totals, health score
- `app/charts.js` — donut + bar charts as vanilla SVG
- `app/pages.js` — Dashboard, Planner, Transactions, Bills
- `app/calculators.js` — savings + debt calculators
- `app/app.js` — bootstrap + hash router
- `main.ts` — hand-in program (writes `/output/dossier.json`)
- `screenshots/` — 4 real screenshots of the running site

## License

MIT — see `LICENSE`.
