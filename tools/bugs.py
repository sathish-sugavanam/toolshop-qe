"""Bug register. Single source for docs/03_Bug_Report.md and the Excel workbook.

Fields: id, title, area, sev (Critical/High/Medium/Low), pri (P1-P3), stop (release blocker),
fix (fix-first rank, 1 = first), tests (BUG ids covered by automated tests), steps, expected, actual.
Severity follows the product brief guide: Critical = money, security, data breach or customers cannot buy.
"""

B = []


def bug(id, title, area, sev, pri, stop, fix, steps, expected, actual, tests=None):
    B.append(dict(id=id, title=title, area=area, sev=sev, pri=pri, stop=stop, fix=fix,
                  steps=steps, expected=expected, actual=actual, tests=tests or [id]))


# ---- Money ----
bug("BUG-014", "Server accepts any unit price on an invoice", "API invoices", "Critical", "P1", True, 1,
    "1. Log in as a customer. 2. POST /invoices with product 1, quantity 2, unit_price 0.01, total 0.02.",
    "422: price must match the catalog price (the server sets prices).", "201 Created, invoice saved at 0.02.")
bug("BUG-015", "Invoice total is not checked against its lines", "API invoices", "Critical", "P1", True, 2,
    "1. POST /invoices with 2 x 20.00 lines and total 1.00.", "422: total must equal sum of price x quantity.", "201 Created with total 1.00.")
bug("BUG-016", "Negative quantity accepted, stock can go negative", "API invoices", "Critical", "P1", True, 3,
    "1. POST /invoices with quantity -3.", "422 for quantity below 1.", "201 Created. Stock increased (or goes below zero for large positive orders).")
bug("BUG-017", "Invoice without items returns 500 with a stack trace", "API invoices", "Medium", "P2", False, 12.5,
    "1. POST /invoices with an empty invoice_items list.", "422 validation error.", "500 'Undefined variable $item' with file paths.")
bug("BUG-018", "Payment check approves unknown payment methods", "API payment", "High", "P1", False, 12,
    "1. POST /payment/check with method 'bogus-pay'.", "4xx for unsupported method.", "200 'Payment was successful'.")
bug("BUG-034", "Product can be created with a negative price", "API products", "High", "P2", False, 17,
    "1. As admin POST /products with price -5.", "422.", "201 Created.")
bug("BUG-049", "Cart line price shows $00.00", "UI cart", "High", "P1", False, 11,
    "1. Add a product (qty 2) to the cart. 2. Open the cart.", "Line price = unit price x quantity.", "Line price shows $00.00 (total is correct).")
bug("BUG-054", "More than 10 pieces cannot be added to the cart", "UI cart", "Medium", "P2", False, 22,
    "1. Open a product. 2. Type 11 in quantity. 3. Add to cart.", "Quantity 11 is accepted (no such rule in the brief).", "Quantity is capped or rejected at 10.")
bug("BUG-047", "Plus button does not increase quantity", "UI product", "High", "P2", False, 13,
    "1. Open any in-stock product. 2. Click '+'.", "Quantity becomes 2.", "Quantity stays 1.")

# ---- Access control and privacy ----
bug("BUG-004", "Any customer can read any user by id (and see the password hash)", "API users", "Critical", "P1", True, 4,
    "1. Log in as customer A. 2. GET /users/{id of customer B}.", "403 or 404.", "200 with full profile including password hash.")
bug("BUG-005", "Customers can list all users and see internal flags", "API users", "Critical", "P1", True, 5,
    "1. Log in as a customer. 2. GET /users.", "403 (admin only).", "200 with all users, including enabled and failed_login_attempts.")
bug("BUG-006", "Invoice list returns every customer's invoices (also anonymous)", "API invoices", "Critical", "P1", True, 6,
    "1. GET /invoices as customer, and again without any token.", "Only own invoices; 401 for anonymous.", "200 with other users' invoices for both.")
bug("BUG-007", "Any customer can open another customer's invoice by id", "API invoices", "Critical", "P1", True, 7,
    "1. Customer B creates an invoice. 2. Customer A GET /invoices/{id}.", "403 or 404.", "200 with full invoice.")
bug("BUG-033", "Any customer can read and delete another customer's favorite", "API favorites", "High", "P2", False, 14,
    "1. Customer B adds a favorite. 2. Customer A GET and DELETE /favorites/{id}.", "403 or 404.", "200 on read, 204 on delete.")
bug("BUG-009", "Anonymous callers can create and delete brands", "API brands", "Critical", "P1", True, 8,
    "1. Without a token POST /brands, then DELETE /brands/{id}.", "401 or 403.", "201 and 204: no authentication needed.",
    ["BUG-009", "BUG-010"])
bug("BUG-011", "Customers can delete products", "API products", "Critical", "P1", True, 9,
    "1. Log in as a customer. 2. DELETE /products/{id}.", "403.", "200: product removed.")
bug("BUG-012", "Customers can change product prices", "API products", "Critical", "P1", True, 10,
    "1. Log in as a customer. 2. PUT /products/{id} with price 0.01.", "403.", "200: price changed for everyone.")
bug("BUG-020", "Sales reports readable without admin rights", "API reports", "High", "P2", False, 15,
    "1. GET /reports/total-sales-of-years without a token, and as a customer.", "401 or 403.", "200 with business data.")
bug("BUG-013", "Wrong role gets 401 instead of 403", "API auth", "Low", "P3", False, 41,
    "1. As a customer DELETE /products/{id} or DELETE /users/{id}.", "403 Forbidden.", "401 Unauthorized.", ["BUG-013"])

# ---- Credentials and sessions ----
bug("BUG-008", "SQL injection in login bypasses the password", "API auth", "Critical", "P1", True, 1.5,
    "1. POST /users/login with email \"admin@practicesoftwaretesting.com' -- \" and any password.", "401.", "200 with a token for the admin account.")
bug("BUG-002", "Password hash returned in registration, /users/me and user lists", "API users", "Critical", "P1", True, 16,
    "1. Register or GET /users/me.", "No password field in any response.", "password (unsalted hash) is returned.",
    ["BUG-002"])
bug("BUG-026", "Changed password is stored as plain text and cannot be used to log in", "API auth", "Critical", "P1", True, 18,
    "1. Register. 2. POST /users/change-password. 3. Log in with the new password.", "Login works; password stored hashed.",
    "401 for both old and new password. Admin view shows the new password in plain text.")
bug("BUG-022", "Account locked after one failed login (rule: three)", "API auth", "Critical", "P1", True, 19,
    "1. Log in with a wrong password once. 2. Log in with the right password.", "Login succeeds (lock after 3 failures).", "400 'Account locked.'")
bug("BUG-003", "Access token lives about 180 days", "API auth", "High", "P2", False, 20,
    "1. Log in. 2. Decode the JWT: exp - iat.", "Short lifetime (hours).", "260000 minutes.")
bug("BUG-001", "Application log file is publicly readable", "API server", "High", "P2", False, 21,
    "1. GET /api/logs/laravel.log without a token.", "401, 403 or 404.", "200 with application log.")
bug("BUG-025", "Duplicate registration reveals a password hint", "API registration", "High", "P2", False, 23,
    "1. Register twice with the same email.", "Generic 409 message.", "'Your password hint is: Name of your cat!'")
bug("BUG-021", "Forgot-password returns 500 with a stack trace for unknown email", "API auth", "Medium", "P2", False, 24,
    "1. POST /users/forgot-password with an unknown or malformed email.", "Handled response (no account enumeration, no stack trace).", "500 with file paths and stack trace.")
bug("BUG-019", "Stock levels exposed to the public", "API products", "Low", "P3", False, 45,
    "1. GET /products/1 without a token.", "No stock field for non-admins.", "stock is returned.")

# ---- Registration and profile ----
bug("BUG-023", "Registration accepts short passwords and invalid emails", "API registration", "High", "P2", False, 25,
    "1. Register with password 'abc12'. 2. Register with email 'notanemail'.", "422 (password at least 9 characters, valid email).", "201 for both.",
    ["BUG-023", "BUG-024"])
bug("BUG-035", "Customer who turns 18 today is rejected", "API registration", "Medium", "P3", False, 36,
    "1. Register with a date of birth exactly 18 years ago today.", "201 (at least 18).", "422 'Customer must be 18 years old.'")
bug("BUG-036", "Missing date of birth returns 404 instead of 422", "API registration", "Low", "P3", False, 44,
    "1. Register without dob.", "422 with a field error.", "404 'Something went wrong'.")
bug("BUG-039", "Names with umlauts and apostrophes are rejected", "API registration", "Medium", "P3", False, 37,
    "1. Register with first name 'Jürgen' and last name \"O'Neil\".", "Accepted (real names). The brief says letters only, so confirm.", "422 invalid format.")
bug("BUG-027", "/users/me returns stale data after a profile update", "API users", "High", "P2", False, 26,
    "1. PUT /users/{id} with a new address. 2. GET /users/me.", "New address returned.", "Old address returned (GET /users/{id} shows the new one).",
    ["BUG-027"])
bug("BUG-038", "Admin user search by full email fails", "API users", "Medium", "P3", False, 38,
    "1. As admin GET /users/search?q=<full email>.", "200 with the user.", "500 'Something went wrong'.")

# ---- Contact ----
bug("BUG-059", "Contact form cannot be submitted from the UI (subject always 'required')", "UI contact", "High", "P1", False, 27,
    "1. Open Contact. 2. Fill all fields and pick a subject. 3. Click Send.", "Message is sent with a confirmation.",
    "'Subject is required' and no request is sent. (Reproduced with Playwright selectOption; confirm manually in Chrome.)")
bug("BUG-056", "Subject list contains 'Error 101' and 'Error 202' entries", "UI contact", "Medium", "P3", False, 39,
    "1. Open Contact. 2. Open the subject list.", "Only real subjects.", "'Error 101: Subject not found' and 'Error 202: Translation error'.")
bug("BUG-028", "Contact API accepts an invalid email", "API contact", "Medium", "P3", False, 40,
    "1. POST /messages with email 'zzz'.", "422.", "200.")
bug("BUG-029", "PDF and JPG attachments are rejected", "API contact", "Medium", "P2", False, 28,
    "1. Attach a .pdf or .jpg to a message.", "Accepted (txt, pdf, jpg allowed).", "400 'we only accept txt files'.")
bug("BUG-030", "Empty (0 KB) attachment is accepted", "API contact", "Low", "P3", False, 46,
    "1. Attach an empty .txt.", "Rejected (size must be above 0 KB).", "200.")
bug("BUG-031", "Attachment over 500 KB is accepted", "API contact", "Medium", "P3", False, 42,
    "1. Attach a 600 KB .txt.", "Rejected (500 KB limit).", "200.")

# ---- Search and navigation ----
bug("BUG-032", "Search with a quote character returns 500", "API products", "Medium", "P2", False, 29,
    "1. GET /products/search?q=' OR 1=1 --", "200 with no results.", "500 'Something went wrong' (possible SQL injection surface).")
bug("BUG-055", "UI sort is reversed (Price Low-High shows highest first)", "UI catalog", "Medium", "P2", False, 30,
    "1. Home. 2. Sort by 'Price (Low - High)' or 'Name (A - Z)'.", "Ascending order.", "Descending order (labels swapped).",
    ["BUG-055"])
bug("BUG-058", "Chainsaws category opens a 404 page", "UI navigation", "Medium", "P2", False, 31,
    "1. Categories > Chainsaws.", "Product list.", "'404 Error Page Not Found'.")
bug("BUG-057", "Home link in the menu opens the Contact page", "UI navigation", "Medium", "P2", False, 32,
    "1. From a product page click Home.", "Home page.", "Contact page.")
bug("BUG-043", "A category menu item reads 'UNDEFINED'", "UI navigation", "Low", "P3", False, 47,
    "1. Open the main menu.", "Proper category name.", "'UNDEFINED' next to Power Tools.")
bug("BUG-040", "Typos in labels: 'Contakt', 'Sorth', 'Serch'", "UI text", "Low", "P3", False, 48,
    "1. Open Home.", "Contact, Sort, Search.", "Contakt, Sorth, Serch.", ["BUG-040", "BUG-041", "BUG-042"])

# ---- Account and checkout UI ----
bug("BUG-044", "Header shows 'User Data not found' instead of the user's name", "UI account", "Medium", "P2", False, 33,
    "1. Log in. 2. Look at the user menu.", "First and last name.", "'User Data not found'.")
bug("BUG-045", "Profile shows first and last name swapped", "UI account", "Medium", "P2", False, 34,
    "1. Log in. 2. Open My profile.", "First name in First name.", "Last name shown in First name field and the other way round.")
bug("BUG-046", "Profile city shows 'City not found'", "UI account", "Medium", "P2", False, 35,
    "1. Log in. 2. Open My profile.", "Saved city (e.g. Vienna).", "'City not found'.")
bug("BUG-048", "Error toast on add to cart and add to favorites although the action works", "UI cart", "High", "P1", False, 43,
    "1. Open a product. 2. Click Add to cart (or Add to favorites).", "Success message.", "'Oeps, something went wrong.' but the item is added.",
    ["BUG-048", "BUG-050"])
bug("BUG-051", "Checkout postcode is prefilled with 'missing value'", "UI checkout", "High", "P1", False, 49,
    "1. Log in. 2. Add to cart. 3. Proceed to the address step.", "Postcode from the profile.", "'missing value'.")
bug("BUG-052", "Payment list contains 'Errror 304 - Missing Payment Gateway'", "UI checkout", "Medium", "P2", False, 50,
    "1. Reach the payment step. 2. Open the payment method list.", "Only real methods.", "An error entry is selectable.")

BY_ID = {b["id"]: b for b in B}
assert len({b["id"] for b in B}) == len(B)
