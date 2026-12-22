# Toolshop QE suite

Playwright + TypeScript tests for the Toolshop `api-with-bugs` build, plus the FreshCart AI assistant tests and a k6 performance check.

## Layout

| Path | Purpose |
|---|---|
| `tests/api` | API tests per Swagger resource: auth, registration, users, catalog, admin access, invoices and payment, favorites and contact |
| `tests/ui` | UI: one end-to-end purchase, plus user-facing checks for cart, checkout, account and site text |
| `src/api/client.ts` | API helpers: login, create user, invoice builder, temp product, stock repair |
| `src/fixtures` | `api.ts` and `ui.ts`: fresh customers, admin token, shared test product, page objects |
| `src/pages/pages.ts` | Page objects (selectors use `data-test` only) |
| `src/data/accounts.ts` | Seeded accounts (read only) and user factory |
| `docs` | Use case understanding, functional test cases, bug report, Excel workbook |
| `tools` | `bugs.py` (bug register) and `gen_docs.py` (builds docs from the latest run) |
| `freshcart` | FreshCart AI assistant: golden datasets, runner, deterministic checks, JevEval scoring, report |
| `perf` | k6 performance check for the Toolshop API |

## Run

```bash
npm ci
npx playwright install chromium
npm test                 # api + ui
npm run test:api         # API only
npm run test:ui          # UI only
npm run report           # open the HTML report (reports/html)
npx playwright test --grep-invert @known-bug   # only checks that should pass today
```

Config via environment (or `.env`): `BASE_URL` (default `https://d24o8yvulo0n9g.cloudfront.net`).

## FreshCart (AI testing)

Golden datasets, runner, checks and report are in `freshcart/`. Full layout and run order: `freshcart/README.md`.

```bash
cd freshcart
.venv/bin/python runner/runner.py 3                          # run 38 cases, 3 repeats
.venv/bin/python deterministic_checks/deterministic_checks.py
.venv/bin/python jeveval/jeveval.py                          # needs Ollama with clef-2:cloud
```

Report and export: `freshcart/results/Report.docx` (and `.md`), `export.json`, `export.csv`, `human_vs_judge.md`, `human_rating_sheet.md`.
Generation of the goldens needs the local chat model on `http://127.0.0.1:8080` (`seed/`).

## Performance (k6)

`perf/toolshop.k6.js` runs 2 virtual users for 1 minute (brief: afternoons only, max 2 users). Read-only journey plus login, using a fresh throwaway customer.

```bash
k6 run perf/toolshop.k6.js
```

Last run results: `perf/summary.md` and `perf/results.txt`.

## CI

`.github/workflows/tests.yml` (GitHub Actions) runs on pull requests and on manual dispatch. It runs the API and UI projects as two parallel jobs. Each uploads `reports/` and `test-results/` (HTML report, JUnit, JSON, traces), then runs `tools/check_results.py`.
