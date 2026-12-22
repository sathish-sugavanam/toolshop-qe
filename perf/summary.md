# Toolshop performance check

**Script:** `perf/toolshop.k6.js` (k6 v2.4.0). **Window:** afternoon, 15:28 IST, 22 Dec 2026. **Load:** 2 virtual users, 1 minute. Read-only journey: product list, search, filter+sort, product detail, login, `/users/me`. Setup registers one fresh throwaway customer through the API.

## Result: all thresholds passed

| Metric | Value | Threshold | Result |
|---|---|---|---|
| Checks passed | 168 of 168 (100%) | > 99% | pass |
| Failed HTTP requests | 0 of 145 (0%) | < 1% | pass |
| Request duration p95 | 392.9 ms | < 1500 ms | pass |
| p95, products list | 357.9 ms | < 1000 ms | pass |
| p95, login | 330.7 ms | < 2000 ms | pass |
| Iterations | 24 | - | - |
| Duration avg / med / max | 340 / 316 / 2060 ms | - | one 2 s outlier (cold start) |

## Note on the first run (14:28)

The first run (same script, before it had a setup step) logged in as the seeded `customer@practicesoftwaretesting.com` account and got 26 of 26 logins rejected with "Account locked". This is the lockout defect from the API suite (BUG-022: one wrong password locks the account, and a shared account is locked for everyone who uses it). It is not a performance problem. The script now registers its own fresh user for the login step, which fixed it: second run, 100% pass.

Saved output: `perf/results.txt`.
