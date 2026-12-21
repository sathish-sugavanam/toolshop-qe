# Toolshop QE suite

Playwright + TypeScript tests for the Toolshop `api-with-bugs` build. API tests are the bulk (inverted pyramid). UI tests are lean and check what a user sees.

## Layout

| Path | Purpose |
|---|---|
| `tests/api` | API tests per Swagger resource: auth, registration, users, catalog, admin access, invoices and payment, favorites and contact |
| `tests/ui` | Lean UI: one end-to-end purchase, plus user-facing checks for cart, checkout, account and site text |
| `src/api/client.ts` | API helpers: login, create user, invoice builder, temp product, stock repair |
| `src/fixtures` | `api.ts` and `ui.ts`: fresh customers, admin token, shared test product, page objects |
| `src/pages/pages.ts` | Page objects (selectors use `data-test` only) |
| `src/data/accounts.ts` | Seeded accounts (read only) and user factory |
| `docs` | Use case understanding, functional test cases, bug report, Excel workbook |
| `tools` | `bugs.py` (bug register) and `gen_docs.py` (builds docs from the latest run) |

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

Config via environment (or `.env`): `BASE_URL` (default `https://d24o8yvulo0n9g.cloudfront.net`). The company VPN must be on.

Reports land in `reports/` (`html/`, `junit.xml`, `results.json`).

## Known-bug tests

A test named `[BUG-nnn] ...` and tagged `@known-bug` encodes the correct behaviour. It **fails while the bug exists** and passes once the bug is fixed. The failing tests are the findings: `docs/03_Bug_Report.md` maps each bug to its tests. A run is healthy when every failure is tagged `@known-bug`.

## Rules for a shared environment

- Only freshly registered users are mutated. Seeded accounts are read only.
- Invoice tests use one shared product, "QE Shared Test Product" (created once, reused, never deleted: the API returns 409 for products that have invoices).
- UI purchases use one catalog product and restore its stock after the worker finishes.
- Workers are capped (3 locally, 2 in CI). Performance tests must stay at 2 virtual users, afternoons only.

## Regenerate docs

```bash
python3 -m venv .venv && .venv/bin/pip install openpyxl
.venv/bin/python tools/gen_docs.py --xlsx
```
