# Toolshop QE suite

Playwright + TypeScript tests for the Toolshop `api-with-bugs` build.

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

## CI

`.github/workflows/tests.yml` (GitHub Actions) runs on pull requests and on manual dispatch. It runs the API and UI projects as two parallel jobs. Each uploads `reports/` and `test-results/` (HTML report, JUnit, JSON, traces), then runs `tools/check_results.py`.

- The gate fails a job only on unexpected results: an untagged failure, or a `@known-bug` test that now passes (the bug is fixed, so remove the tag). Known bugs stay red in the report on purpose.
- The app is VPN only. Hosted runners get a 403, so jobs need a self-hosted runner on the VPN with the labels `self-hosted` and `vpn`.
- Local check: `npx playwright test; python3 tools/check_results.py`.

