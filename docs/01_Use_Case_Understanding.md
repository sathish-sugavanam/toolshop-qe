---
title: "Toolshop: Use Case Understanding"
---

## What the app does

Toolshop is an online shop for hand tools, power tools and rentals. Guests browse, search, filter and sort a catalog. Registered customers add items to a cart, check out with an address and payment method, then view their invoices. They also manage a profile, favorites and contact messages. Admins manage products, brands, categories, users and reports.

The system under test is the `api-with-bugs` build: UI on a REST API (JWT auth, Swagger at `/api/documentation`), an email/PDF queue, hosted behind CloudFront. This build has planted defects, so the goal is to find and rank them, not just to confirm happy paths.

## Components I reviewed

| Component | What it does | Test angle |
|---|---|---|
| UI | Catalog, cart, 4-step checkout wizard, account pages | Lean user-facing flows| 
|REST API | 14 resource groups, about 55 endpoints | Main test surface |
| Auth (JWT) | Login, refresh, logout, lockout, change password | Security and rules |
| Mail and PDF queue | Order confirmation emails, invoice PDF | Checked via user-facing outcome only |
| DB | Users, products, invoices, favorites, messages | Checked through the API |

## Key flows

1. Search or browse, sort, filter by price, open a product, add to cart.
2. Cart, proceed to checkout, log in (guest) or continue (logged in), address, payment, confirm, invoice.
3. Register, log in, lockout after 3 wrong passwords, forgot and change password.
4. Profile update, favorites, invoices, messages.
5. Contact form with attachment (txt, pdf, jpg; up to 500 KB).
6. Admin: product, brand and category management, user management, sales reports.

## Top 5 issues

1. **Money is decided by the client.** The invoice endpoint accepts any unit price, total or negative quantity. A customer can buy at 0.01 or pay a negative total. Stock can also go negative (overselling).
2. **Broken access control.** Any customer can read other users and all invoices (even anonymous calls), list all users, and call admin-only product and brand actions. This is the biggest data-privacy and fraud exposure.
3. **Credentials and tokens.** Passwords are shown in plain text or unsalted hash in API responses, tokens live about 180 days, login is open to SQL injection, and the app log file is public.
4. **Account access.** One wrong password locks the user (rule says 3). A changed password does not work afterwards. Customers can be locked out of buying.
5. **Checkout blockers.** Add to cart shows an error, the cart line price shows $00.00, the postcode is prefilled with "missing value", and the payment list has an error entry. Together they hurt conversion.

## Test approach

| Area | How | Why |
|---|---|---|
| API (about 70% of effort) | Playwright API tests per Swagger resource: happy path, validation, boundary, auth and role checks, data exposure | Business rules live in the API. Cheap, fast, stable |
| UI (about 30%) | Playwright with page objects and fixtures: one end-to-end purchase flow plus user-facing behaviour checks | The UI only needs to prove the flows work and show what users see |
| Exploratory | Tours: money, landmark, FedEx (data across screens), garbage collector (labels, buttons), bad boy (security) | Finds what scripts miss |
| Performance | Short k6 run, 1 to 2 users, afternoon window | Per the brief |


