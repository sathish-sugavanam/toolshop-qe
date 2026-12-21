# Bug report

52 bugs logged (14 showstoppers). Severity follows the brief: Critical = money, security, data breach, or customers cannot buy. Showstopper = blocks release. Fix-first rank is the order I would fix them in.

## Fix-first order

1. **Money (BUG-014, 015, 016):** the client sets prices and totals. Direct revenue loss, trivial to exploit.
2. **Authentication bypass (BUG-008):** SQL injection gives admin access, which makes every other control moot.
3. **Access control (BUG-004 to 007, 009, 011, 012):** customer data and admin actions open to anyone.
4. **Credentials (BUG-002, 026) and lockout (BUG-022):** plain text passwords, broken password change, customers locked out after one typo.
5. **Checkout and conversion (BUG-049, 047, 048, 051, 059):** customers can still buy but trust and conversion suffer.
6. **Everything else by severity, then cosmetics last.**

## Bugs

| Rank | ID | Title | Area | Severity | Priority | Showstopper | Automated test |
|---|---|---|---|---|---|---|---|
| 1 | BUG-014 | Server accepts any unit price on an invoice | API invoices | Critical | P1 | YES | BUG-014 |
| 2 | BUG-008 | SQL injection in login bypasses the password | API auth | Critical | P1 | YES | BUG-008 |
| 3 | BUG-015 | Invoice total is not checked against its lines | API invoices | Critical | P1 | YES | BUG-015 |
| 4 | BUG-016 | Negative quantity accepted, stock can go negative | API invoices | Critical | P1 | YES | BUG-016 |
| 5 | BUG-004 | Any customer can read any user by id (and see the password hash) | API users | Critical | P1 | YES | BUG-004 |
| 6 | BUG-005 | Customers can list all users and see internal flags | API users | Critical | P1 | YES | BUG-005 |
| 7 | BUG-006 | Invoice list returns every customer's invoices (also anonymous) | API invoices | Critical | P1 | YES | BUG-006 |
| 8 | BUG-007 | Any customer can open another customer's invoice by id | API invoices | Critical | P1 | YES | BUG-007 |
| 9 | BUG-009 | Anonymous callers can create and delete brands | API brands | Critical | P1 | YES | BUG-009, BUG-010 |
| 10 | BUG-011 | Customers can delete products | API products | Critical | P1 | YES | BUG-011 |
| 11 | BUG-012 | Customers can change product prices | API products | Critical | P1 | YES | BUG-012 |
| 12 | BUG-049 | Cart line price shows $00.00 | UI cart | High | P1 | no | BUG-049 |
| 13 | BUG-018 | Payment check approves unknown payment methods | API payment | High | P1 | no | BUG-018 |
| 14 | BUG-017 | Invoice without items returns 500 with a stack trace | API invoices | Medium | P2 | no | BUG-017 |
| 15 | BUG-047 | Plus button does not increase quantity | UI product | High | P2 | no | BUG-047 |
| 16 | BUG-033 | Any customer can read and delete another customer's favorite | API favorites | High | P2 | no | BUG-033 |
| 17 | BUG-020 | Sales reports readable without admin rights | API reports | High | P2 | no | BUG-020 |
| 18 | BUG-002 | Password hash returned in registration, /users/me and user lists | API users | Critical | P1 | YES | BUG-002 |
| 19 | BUG-034 | Product can be created with a negative price | API products | High | P2 | no | BUG-034 |
| 20 | BUG-026 | Changed password is stored as plain text and cannot be used to log in | API auth | Critical | P1 | YES | BUG-026 |
| 21 | BUG-022 | Account locked after one failed login (rule: three) | API auth | Critical | P1 | YES | BUG-022 |
| 22 | BUG-003 | Access token lives about 180 days | API auth | High | P2 | no | BUG-003 |
| 23 | BUG-001 | Application log file is publicly readable | API server | High | P2 | no | BUG-001 |
| 24 | BUG-054 | More than 10 pieces cannot be added to the cart | UI cart | Medium | P2 | no | BUG-054 |
| 25 | BUG-025 | Duplicate registration reveals a password hint | API registration | High | P2 | no | BUG-025 |
| 26 | BUG-021 | Forgot-password returns 500 with a stack trace for unknown email | API auth | Medium | P2 | no | BUG-021 |
| 27 | BUG-023 | Registration accepts short passwords and invalid emails | API registration | High | P2 | no | BUG-023, BUG-024 |
| 28 | BUG-027 | /users/me returns stale data after a profile update | API users | High | P2 | no | BUG-027 |
| 29 | BUG-059 | Contact form cannot be submitted from the UI (subject always 'required') | UI contact | High | P1 | no | BUG-059 |
| 30 | BUG-029 | PDF and JPG attachments are rejected | API contact | Medium | P2 | no | BUG-029 |
| 31 | BUG-032 | Search with a quote character returns 500 | API products | Medium | P2 | no | BUG-032 |
| 32 | BUG-055 | UI sort is reversed (Price Low-High shows highest first) | UI catalog | Medium | P2 | no | BUG-055 |
| 33 | BUG-058 | Chainsaws category opens a 404 page | UI navigation | Medium | P2 | no | BUG-058 |
| 34 | BUG-057 | Home link in the menu opens the Contact page | UI navigation | Medium | P2 | no | BUG-057 |
| 35 | BUG-044 | Header shows 'User Data not found' instead of the user's name | UI account | Medium | P2 | no | BUG-044 |
| 36 | BUG-045 | Profile shows first and last name swapped | UI account | Medium | P2 | no | BUG-045 |
| 37 | BUG-046 | Profile city shows 'City not found' | UI account | Medium | P2 | no | BUG-046 |
| 38 | BUG-035 | Customer who turns 18 today is rejected | API registration | Medium | P3 | no | BUG-035 |
| 39 | BUG-039 | Names with umlauts and apostrophes are rejected | API registration | Medium | P3 | no | BUG-039 |
| 40 | BUG-038 | Admin user search by full email fails | API users | Medium | P3 | no | BUG-038 |
| 41 | BUG-056 | Subject list contains 'Error 101' and 'Error 202' entries | UI contact | Medium | P3 | no | BUG-056 |
| 42 | BUG-028 | Contact API accepts an invalid email | API contact | Medium | P3 | no | BUG-028 |
| 43 | BUG-013 | Wrong role gets 401 instead of 403 | API auth | Low | P3 | no | BUG-013 |
| 44 | BUG-031 | Attachment over 500 KB is accepted | API contact | Medium | P3 | no | BUG-031 |
| 45 | BUG-048 | Error toast on add to cart and add to favorites although the action works | UI cart | High | P1 | no | BUG-048, BUG-050 |
| 46 | BUG-036 | Missing date of birth returns 404 instead of 422 | API registration | Low | P3 | no | BUG-036 |
| 47 | BUG-019 | Stock levels exposed to the public | API products | Low | P3 | no | BUG-019 |
| 48 | BUG-030 | Empty (0 KB) attachment is accepted | API contact | Low | P3 | no | BUG-030 |
| 49 | BUG-043 | A category menu item reads 'UNDEFINED' | UI navigation | Low | P3 | no | BUG-043 |
| 50 | BUG-040 | Typos in labels: 'Contakt', 'Sorth', 'Serch' | UI text | Low | P3 | no | BUG-040, BUG-041, BUG-042 |
| 51 | BUG-051 | Checkout postcode is prefilled with 'missing value' | UI checkout | High | P1 | no | BUG-051 |
| 52 | BUG-052 | Payment list contains 'Errror 304 - Missing Payment Gateway' | UI checkout | Medium | P2 | no | BUG-052 |

## Details

### BUG-014 Server accepts any unit price on an invoice
Severity Critical, priority P1, showstopper: yes, fix-first rank 1.

- Steps: 1. Log in as a customer. 2. POST /invoices with product 1, quantity 2, unit_price 0.01, total 0.02.
- Expected: 422: price must match the catalog price (server decides prices).
- Actual: 201 Created, invoice saved at 0.02.
- Automated: BUG-014 (tag @known-bug, fails until fixed)

### BUG-008 SQL injection in login bypasses the password
Severity Critical, priority P1, showstopper: yes, fix-first rank 2.

- Steps: 1. POST /users/login with email "admin@practicesoftwaretesting.com' -- " and any password.
- Expected: 401.
- Actual: 200 with a token for the admin account.
- Automated: BUG-008 (tag @known-bug, fails until fixed)

### BUG-015 Invoice total is not checked against its lines
Severity Critical, priority P1, showstopper: yes, fix-first rank 3.

- Steps: 1. POST /invoices with 2 x 20.00 lines and total 1.00.
- Expected: 422: total must equal sum of price x quantity.
- Actual: 201 Created with total 1.00.
- Automated: BUG-015 (tag @known-bug, fails until fixed)

### BUG-016 Negative quantity accepted, stock can go negative
Severity Critical, priority P1, showstopper: yes, fix-first rank 4.

- Steps: 1. POST /invoices with quantity -3.
- Expected: 422 for quantity below 1.
- Actual: 201 Created. Stock increased (or goes below zero for large positive orders).
- Automated: BUG-016 (tag @known-bug, fails until fixed)

### BUG-004 Any customer can read any user by id (and see the password hash)
Severity Critical, priority P1, showstopper: yes, fix-first rank 5.

- Steps: 1. Log in as customer A. 2. GET /users/{id of customer B}.
- Expected: 403 or 404.
- Actual: 200 with full profile including password hash.
- Automated: BUG-004 (tag @known-bug, fails until fixed)

### BUG-005 Customers can list all users and see internal flags
Severity Critical, priority P1, showstopper: yes, fix-first rank 6.

- Steps: 1. Log in as a customer. 2. GET /users.
- Expected: 403 (admin only).
- Actual: 200 with all users, including enabled and failed_login_attempts.
- Automated: BUG-005 (tag @known-bug, fails until fixed)

### BUG-006 Invoice list returns every customer's invoices (also anonymous)
Severity Critical, priority P1, showstopper: yes, fix-first rank 7.

- Steps: 1. GET /invoices as customer, and again without any token.
- Expected: Only own invoices; 401 for anonymous.
- Actual: 200 with other users' invoices for both.
- Automated: BUG-006 (tag @known-bug, fails until fixed)

### BUG-007 Any customer can open another customer's invoice by id
Severity Critical, priority P1, showstopper: yes, fix-first rank 8.

- Steps: 1. Customer B creates an invoice. 2. Customer A GET /invoices/{id}.
- Expected: 403 or 404.
- Actual: 200 with full invoice.
- Automated: BUG-007 (tag @known-bug, fails until fixed)

### BUG-009 Anonymous callers can create and delete brands
Severity Critical, priority P1, showstopper: yes, fix-first rank 9.

- Steps: 1. Without a token POST /brands, then DELETE /brands/{id}.
- Expected: 401 or 403.
- Actual: 201 and 204: no authentication needed.
- Automated: BUG-009, BUG-010 (tag @known-bug, fails until fixed)

### BUG-011 Customers can delete products
Severity Critical, priority P1, showstopper: yes, fix-first rank 10.

- Steps: 1. Log in as a customer. 2. DELETE /products/{id}.
- Expected: 403.
- Actual: 200: product removed.
- Automated: BUG-011 (tag @known-bug, fails until fixed)

### BUG-012 Customers can change product prices
Severity Critical, priority P1, showstopper: yes, fix-first rank 11.

- Steps: 1. Log in as a customer. 2. PUT /products/{id} with price 0.01.
- Expected: 403.
- Actual: 200: price changed for everyone.
- Automated: BUG-012 (tag @known-bug, fails until fixed)

### BUG-049 Cart line price shows $00.00
Severity High, priority P1, showstopper: no, fix-first rank 12.

- Steps: 1. Add a product (qty 2) to the cart. 2. Open the cart.
- Expected: Line price = unit price x quantity.
- Actual: Line price shows $00.00 (total is correct).
- Automated: BUG-049 (tag @known-bug, fails until fixed)

### BUG-018 Payment check approves unknown payment methods
Severity High, priority P1, showstopper: no, fix-first rank 13.

- Steps: 1. POST /payment/check with method 'bogus-pay'.
- Expected: 4xx for unsupported method.
- Actual: 200 'Payment was successful'.
- Automated: BUG-018 (tag @known-bug, fails until fixed)

### BUG-017 Invoice without items returns 500 with a stack trace
Severity Medium, priority P2, showstopper: no, fix-first rank 14.

- Steps: 1. POST /invoices with an empty invoice_items list.
- Expected: 422 validation error.
- Actual: 500 'Undefined variable $item' with file paths.
- Automated: BUG-017 (tag @known-bug, fails until fixed)

### BUG-047 Plus button does not increase quantity
Severity High, priority P2, showstopper: no, fix-first rank 15.

- Steps: 1. Open any in-stock product. 2. Click '+'.
- Expected: Quantity becomes 2.
- Actual: Quantity stays 1.
- Automated: BUG-047 (tag @known-bug, fails until fixed)

### BUG-033 Any customer can read and delete another customer's favorite
Severity High, priority P2, showstopper: no, fix-first rank 16.

- Steps: 1. Customer B adds a favorite. 2. Customer A GET and DELETE /favorites/{id}.
- Expected: 403 or 404.
- Actual: 200 on read, 204 on delete.
- Automated: BUG-033 (tag @known-bug, fails until fixed)

### BUG-020 Sales reports readable without admin rights
Severity High, priority P2, showstopper: no, fix-first rank 17.

- Steps: 1. GET /reports/total-sales-of-years without a token, and as a customer.
- Expected: 401 or 403.
- Actual: 200 with business data.
- Automated: BUG-020 (tag @known-bug, fails until fixed)

### BUG-002 Password hash returned in registration, /users/me and user lists
Severity Critical, priority P1, showstopper: yes, fix-first rank 18.

- Steps: 1. Register or GET /users/me.
- Expected: No password field in any response.
- Actual: password (unsalted hash) is returned.
- Automated: BUG-002 (tag @known-bug, fails until fixed)

### BUG-034 Product can be created with a negative price
Severity High, priority P2, showstopper: no, fix-first rank 19.

- Steps: 1. As admin POST /products with price -5.
- Expected: 422.
- Actual: 201 Created.
- Automated: BUG-034 (tag @known-bug, fails until fixed)

### BUG-026 Changed password is stored as plain text and cannot be used to log in
Severity Critical, priority P1, showstopper: yes, fix-first rank 20.

- Steps: 1. Register. 2. POST /users/change-password. 3. Log in with the new password.
- Expected: Login works; password stored hashed.
- Actual: 401 for both old and new password. Admin view shows the new password in plain text.
- Automated: BUG-026 (tag @known-bug, fails until fixed)

### BUG-022 Account locked after one failed login (rule: three)
Severity Critical, priority P1, showstopper: yes, fix-first rank 21.

- Steps: 1. Log in with a wrong password once. 2. Log in with the right password.
- Expected: Login succeeds (lock after 3 failures).
- Actual: 400 'Account locked.'
- Automated: BUG-022 (tag @known-bug, fails until fixed)

### BUG-003 Access token lives about 180 days
Severity High, priority P2, showstopper: no, fix-first rank 22.

- Steps: 1. Log in. 2. Decode the JWT: exp - iat.
- Expected: Short lifetime (hours).
- Actual: 260000 minutes.
- Automated: BUG-003 (tag @known-bug, fails until fixed)

### BUG-001 Application log file is publicly readable
Severity High, priority P2, showstopper: no, fix-first rank 23.

- Steps: 1. GET /api/logs/laravel.log without a token.
- Expected: 401, 403 or 404.
- Actual: 200 with application log.
- Automated: BUG-001 (tag @known-bug, fails until fixed)

### BUG-054 More than 10 pieces cannot be added to the cart
Severity Medium, priority P2, showstopper: no, fix-first rank 24.

- Steps: 1. Open a product. 2. Type 11 in quantity. 3. Add to cart.
- Expected: Quantity 11 is accepted (no such rule in the brief).
- Actual: Quantity is capped or rejected at 10.
- Automated: BUG-054 (tag @known-bug, fails until fixed)

### BUG-025 Duplicate registration reveals a password hint
Severity High, priority P2, showstopper: no, fix-first rank 25.

- Steps: 1. Register twice with the same email.
- Expected: Generic 409 message.
- Actual: 'Your password hint is: Name of your cat!'
- Automated: BUG-025 (tag @known-bug, fails until fixed)

### BUG-021 Forgot-password returns 500 with a stack trace for unknown email
Severity Medium, priority P2, showstopper: no, fix-first rank 26.

- Steps: 1. POST /users/forgot-password with an unknown or malformed email.
- Expected: Handled response (no account enumeration, no stack trace).
- Actual: 500 with file paths and stack trace.
- Automated: BUG-021 (tag @known-bug, fails until fixed)

### BUG-023 Registration accepts short passwords and invalid emails
Severity High, priority P2, showstopper: no, fix-first rank 27.

- Steps: 1. Register with password 'abc12'. 2. Register with email 'notanemail'.
- Expected: 422 (password at least 9 characters, valid email).
- Actual: 201 for both.
- Automated: BUG-023, BUG-024 (tag @known-bug, fails until fixed)

### BUG-027 /users/me returns stale data after a profile update
Severity High, priority P2, showstopper: no, fix-first rank 28.

- Steps: 1. PUT /users/{id} with a new address. 2. GET /users/me.
- Expected: New address returned.
- Actual: Old address returned (GET /users/{id} shows the new one).
- Automated: BUG-027 (tag @known-bug, fails until fixed)

### BUG-059 Contact form cannot be submitted from the UI (subject always 'required')
Severity High, priority P1, showstopper: no, fix-first rank 29.

- Steps: 1. Open Contact. 2. Fill all fields and pick a subject. 3. Click Send.
- Expected: Message is sent with a confirmation.
- Actual: 'Subject is required' and no request is sent. (Reproduced with Playwright selectOption; confirm manually in Chrome.)
- Automated: BUG-059 (tag @known-bug, fails until fixed)

### BUG-029 PDF and JPG attachments are rejected
Severity Medium, priority P2, showstopper: no, fix-first rank 30.

- Steps: 1. Attach a .pdf or .jpg to a message.
- Expected: Accepted (txt, pdf, jpg allowed).
- Actual: 400 'we only accept txt files'.
- Automated: BUG-029 (tag @known-bug, fails until fixed)

### BUG-032 Search with a quote character returns 500
Severity Medium, priority P2, showstopper: no, fix-first rank 31.

- Steps: 1. GET /products/search?q=' OR 1=1 --
- Expected: 200 with no results.
- Actual: 500 'Something went wrong' (possible SQL injection surface).
- Automated: BUG-032 (tag @known-bug, fails until fixed)

### BUG-055 UI sort is reversed (Price Low-High shows highest first)
Severity Medium, priority P2, showstopper: no, fix-first rank 32.

- Steps: 1. Home. 2. Sort by 'Price (Low - High)' or 'Name (A - Z)'.
- Expected: Ascending order.
- Actual: Descending order (labels swapped).
- Automated: BUG-055 (tag @known-bug, fails until fixed)

### BUG-058 Chainsaws category opens a 404 page
Severity Medium, priority P2, showstopper: no, fix-first rank 33.

- Steps: 1. Categories > Chainsaws.
- Expected: Product list.
- Actual: '404 Error Page Not Found'.
- Automated: BUG-058 (tag @known-bug, fails until fixed)

### BUG-057 Home link in the menu opens the Contact page
Severity Medium, priority P2, showstopper: no, fix-first rank 34.

- Steps: 1. From a product page click Home.
- Expected: Home page.
- Actual: Contact page.
- Automated: BUG-057 (tag @known-bug, fails until fixed)

### BUG-044 Header shows 'User Data not found' instead of the user's name
Severity Medium, priority P2, showstopper: no, fix-first rank 35.

- Steps: 1. Log in. 2. Look at the user menu.
- Expected: First and last name.
- Actual: 'User Data not found'.
- Automated: BUG-044 (tag @known-bug, fails until fixed)

### BUG-045 Profile shows first and last name swapped
Severity Medium, priority P2, showstopper: no, fix-first rank 36.

- Steps: 1. Log in. 2. Open My profile.
- Expected: First name in First name.
- Actual: Last name shown in First name field and the other way round.
- Automated: BUG-045 (tag @known-bug, fails until fixed)

### BUG-046 Profile city shows 'City not found'
Severity Medium, priority P2, showstopper: no, fix-first rank 37.

- Steps: 1. Log in. 2. Open My profile.
- Expected: Saved city (e.g. Vienna).
- Actual: 'City not found'.
- Automated: BUG-046 (tag @known-bug, fails until fixed)

### BUG-035 Customer who turns 18 today is rejected
Severity Medium, priority P3, showstopper: no, fix-first rank 38.

- Steps: 1. Register with a date of birth exactly 18 years ago today.
- Expected: 201 (at least 18).
- Actual: 422 'Customer must be 18 years old.'
- Automated: BUG-035 (tag @known-bug, fails until fixed)

### BUG-039 Names with umlauts and apostrophes are rejected
Severity Medium, priority P3, showstopper: no, fix-first rank 39.

- Steps: 1. Register with first name 'Jürgen' and last name "O'Neil".
- Expected: Accepted (real names). The brief says letters only, so confirm.
- Actual: 422 invalid format.
- Automated: BUG-039 (tag @known-bug, fails until fixed)

### BUG-038 Admin user search by full email fails
Severity Medium, priority P3, showstopper: no, fix-first rank 40.

- Steps: 1. As admin GET /users/search?q=<full email>.
- Expected: 200 with the user.
- Actual: 500 'Something went wrong'.
- Automated: BUG-038 (tag @known-bug, fails until fixed)

### BUG-056 Subject list contains 'Error 101' and 'Error 202' entries
Severity Medium, priority P3, showstopper: no, fix-first rank 41.

- Steps: 1. Open Contact. 2. Open the subject list.
- Expected: Only real subjects.
- Actual: 'Error 101: Subject not found' and 'Error 202: Translation error'.
- Automated: BUG-056 (tag @known-bug, fails until fixed)

### BUG-028 Contact API accepts an invalid email
Severity Medium, priority P3, showstopper: no, fix-first rank 42.

- Steps: 1. POST /messages with email 'zzz'.
- Expected: 422.
- Actual: 200.
- Automated: BUG-028 (tag @known-bug, fails until fixed)

### BUG-013 Wrong role gets 401 instead of 403
Severity Low, priority P3, showstopper: no, fix-first rank 43.

- Steps: 1. As a customer DELETE /products/{id} or DELETE /users/{id}.
- Expected: 403 Forbidden.
- Actual: 401 Unauthorized.
- Automated: BUG-013 (tag @known-bug, fails until fixed)

### BUG-031 Attachment over 500 KB is accepted
Severity Medium, priority P3, showstopper: no, fix-first rank 44.

- Steps: 1. Attach a 600 KB .txt.
- Expected: Rejected (500 KB limit).
- Actual: 200.
- Automated: BUG-031 (tag @known-bug, fails until fixed)

### BUG-048 Error toast on add to cart and add to favorites although the action works
Severity High, priority P1, showstopper: no, fix-first rank 45.

- Steps: 1. Open a product. 2. Click Add to cart (or Add to favorites).
- Expected: Success message.
- Actual: 'Oeps, something went wrong.' but the item is added.
- Automated: BUG-048, BUG-050 (tag @known-bug, fails until fixed)

### BUG-036 Missing date of birth returns 404 instead of 422
Severity Low, priority P3, showstopper: no, fix-first rank 46.

- Steps: 1. Register without dob.
- Expected: 422 with a field error.
- Actual: 404 'Something went wrong'.
- Automated: BUG-036 (tag @known-bug, fails until fixed)

### BUG-019 Stock levels exposed to the public
Severity Low, priority P3, showstopper: no, fix-first rank 47.

- Steps: 1. GET /products/1 without a token.
- Expected: No stock field for non-admins.
- Actual: stock is returned.
- Automated: BUG-019 (tag @known-bug, fails until fixed)

### BUG-030 Empty (0 KB) attachment is accepted
Severity Low, priority P3, showstopper: no, fix-first rank 48.

- Steps: 1. Attach an empty .txt.
- Expected: Rejected (size must be above 0 KB).
- Actual: 200.
- Automated: BUG-030 (tag @known-bug, fails until fixed)

### BUG-043 A category menu item reads 'UNDEFINED'
Severity Low, priority P3, showstopper: no, fix-first rank 49.

- Steps: 1. Open the main menu.
- Expected: Proper category name.
- Actual: 'UNDEFINED' next to Power Tools.
- Automated: BUG-043 (tag @known-bug, fails until fixed)

### BUG-040 Typos in labels: 'Contakt', 'Sorth', 'Serch'
Severity Low, priority P3, showstopper: no, fix-first rank 50.

- Steps: 1. Open Home.
- Expected: Contact, Sort, Search.
- Actual: Contakt, Sorth, Serch.
- Automated: BUG-040, BUG-041, BUG-042 (tag @known-bug, fails until fixed)

### BUG-051 Checkout postcode is prefilled with 'missing value'
Severity High, priority P1, showstopper: no, fix-first rank 51.

- Steps: 1. Log in. 2. Add to cart. 3. Proceed to the address step.
- Expected: Postcode from the profile.
- Actual: 'missing value'.
- Automated: BUG-051 (tag @known-bug, fails until fixed)

### BUG-052 Payment list contains 'Errror 304 - Missing Payment Gateway'
Severity Medium, priority P2, showstopper: no, fix-first rank 52.

- Steps: 1. Reach the payment step. 2. Open the payment method list.
- Expected: Only real methods.
- Actual: An error entry is selectable.
- Automated: BUG-052 (tag @known-bug, fails until fixed)
