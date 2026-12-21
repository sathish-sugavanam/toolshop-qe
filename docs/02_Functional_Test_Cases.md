# Functional test cases

Generated from the latest run. Feature on the left, one line per test. Layer: API (main), UI (lean), Manual. Status Fail means a known bug (see bug column).

## Account

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-001 | Verify a customer can add a product to favorites and sees it in My favorites | Brief: customer privacy | Positive | UI | Pass |  |
| TC-002 | Verify the header shows the logged-in user's name | Brief: customer privacy | Positive | UI | Fail | BUG-044 |
| TC-003 | Verify the profile shows first name and last name in the right fields | Brief: customer privacy | Positive | UI | Fail | BUG-045 |
| TC-004 | Verify the profile shows the customer's real city | Brief: customer privacy | Positive | UI | Fail | BUG-046 |
| TC-005 | Verify adding a product to favorites shows no error message | Brief: customer privacy | Negative | UI | Fail | BUG-048 |

## Admin functions

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-006 | Verify an admin can create and delete a brand | Brief: admin-only actions | Positive | API | Pass |  |
| TC-007 | Verify an admin can create, update and delete a product | Brief: admin-only actions | Positive | API | Pass |  |
| TC-008 | Verify an admin can read the sales report | Brief: admin-only actions | Positive | API | Pass |  |
| TC-009 | Verify creating a product with a missing required field returns 422 | Brief: admin-only actions | Negative | API | Pass |  |
| TC-010 | Verify an anonymous caller cannot delete a brand | Brief: admin-only actions | Negative | API | Fail | BUG-009 |
| TC-011 | Verify an anonymous caller cannot create a brand | Brief: admin-only actions | Negative | API | Fail | BUG-009 |
| TC-012 | Verify a customer cannot delete a product | Brief: admin-only actions | Negative | API | Fail | BUG-011 |
| TC-013 | Verify a customer cannot change a product price | Brief: admin-only actions | Negative | API | Fail | BUG-012 |
| TC-014 | Verify a wrong-role delete returns 403 Forbidden (not 401 Unauthorized) | Brief: admin-only actions | Negative | API | Fail | BUG-013 |
| TC-015 | Verify a customer cannot read sales reports | Brief: admin-only actions | Negative | API | Fail | BUG-020 |
| TC-016 | Verify an anonymous caller cannot read sales reports | Brief: admin-only actions | Negative | API | Fail | BUG-020 |
| TC-017 | Verify a product cannot be created with a negative price | Brief: admin-only actions | Negative | API | Fail | BUG-034 |

## Auth

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-018 | Verify /users/me without a token returns 401 | US3370 Login | Negative | API | Pass |  |
| TC-019 | Verify a refreshed token can be used to access the account | US3370 Login | Positive | API | Pass |  |
| TC-020 | Verify a registered customer can log in and receives a bearer token | US3370 Login | Positive | API | Pass |  |
| TC-021 | Verify a tampered token is rejected | US3370 Login | Negative | API | Pass |  |
| TC-022 | Verify a token stops working after logout | US3370 Login | Positive | API | Pass |  |
| TC-023 | Verify an authenticated user can read their own profile via /users/me | US3370 Login | Positive | API | Pass |  |
| TC-024 | Verify change-password rejects a wrong current password | US3206 Password security | Negative | API | Pass |  |
| TC-025 | Verify change-password requires authentication | US3206 Password security | Positive | API | Pass |  |
| TC-026 | Verify login is rejected for an unknown email | US3370 Login | Negative | API | Pass |  |
| TC-027 | Verify login is rejected with 401 for a wrong password | US3370 Login | Negative | API | Pass |  |
| TC-028 | Verify login with an empty body is rejected | US3370 Login | Negative | API | Pass |  |
| TC-029 | Verify the account is locked after 3 consecutive failed logins, even with the right password | US3370 Locked user | Positive | API | Pass |  |
| TC-030 | Verify the access token lifetime is reasonable (at most 24 hours) | US3370 Locked user | Positive | API | Fail | BUG-003 |
| TC-031 | Verify an SQL injection payload in the email cannot log in as another user | US3370 Locked user | Negative | API | Fail | BUG-008 |
| TC-032 | Verify forgot-password for an unknown email returns a handled response, not a 500 stack trace | US3206 Password security | Negative | API | Fail | BUG-021 |
| TC-033 | Verify forgot-password rejects a malformed email with 422 | US3206 Password security | Positive | API | Fail | BUG-021 |
| TC-034 | Verify one failed login does not lock the account (lock only after 3 consecutive failures) | US3370 Locked user | Negative | API | Fail | BUG-022 |
| TC-035 | Verify the new password works after a successful password change | US3206 Password security | Positive | API | Fail | BUG-026 |

## Cart

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-036 | Verify the cart total equals unit price x quantity | Brief: totals and invoices | Positive | UI | Pass |  |
| TC-037 | Verify the plus button increases the quantity to 2 | Brief: totals and invoices | Positive | UI | Fail | BUG-047 |
| TC-038 | Verify adding a product to the cart shows no error message | Brief: totals and invoices | Negative | UI | Fail | BUG-048 |
| TC-039 | Verify the cart line price equals unit price x quantity | Brief: totals and invoices | Positive | UI | Fail | BUG-049 |
| TC-040 | Verify more than 10 pieces of a product can be added to the cart | Brief: totals and invoices | Boundary | UI | Fail | BUG-054 |

## Catalog

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-041 | Verify a page beyond the last page returns an empty list | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-042 | Verify a price range with no products returns an empty list | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-043 | Verify a single product can be fetched with its price | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-044 | Verify brands are listed | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-045 | Verify fetching product id "0" returns 404 | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-046 | Verify fetching product id "99999" returns 404 | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-047 | Verify fetching product id "abc" returns 404 | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-048 | Verify page 2 returns different products than page 1 | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-049 | Verify product images are listed | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-050 | Verify related products are returned for a product | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-051 | Verify search is case insensitive | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-052 | Verify searching "hammer" returns only hammer products | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-053 | Verify searching for a non-existing term returns no results | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-054 | Verify sorting by name ascending returns A to Z | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-055 | Verify sorting by name descending returns Z to A | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-056 | Verify sorting by price ascending returns lowest price first | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-057 | Verify sorting by price descending returns highest price first | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-058 | Verify the category tree is returned with sub categories | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-059 | Verify the price range filter only returns products inside the range (boundaries inclusive) | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-060 | Verify the product list returns the first page with pagination metadata | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-061 | Verify the rental filter only returns rental products | Brief: search, sort, filter | Positive | API | Pass |  |
| TC-062 | Verify public product responses do not expose internal stock levels | Brief: search, sort, filter | Negative | API | Fail | BUG-019 |
| TC-063 | Verify a search containing a quote does not cause a server error | Brief: search, sort, filter | Negative | API | Fail | BUG-032 |
| TC-064 | Verify searching for "hammer" shows only hammer products | Brief: search, sort, filter | Positive | UI | Pass |  |
| TC-065 | Verify the search result count message matches the number of products the API returns | Brief: search, sort, filter | Positive | UI | Pass |  |
| TC-066 | Verify sorting by name A to Z orders the products alphabetically | Brief: search, sort, filter | Positive | UI | Fail | BUG-055 |
| TC-067 | Verify sorting by price low to high orders the products by ascending price | Brief: search, sort, filter | Positive | UI | Fail | BUG-055 |
| TC-068 | Verify the Home link in the main menu leads to the home page | Brief: search, sort, filter | Positive | UI | Fail | BUG-057 |
| TC-069 | Verify the Chainsaws category opens a product list instead of a 404 page | Brief: search, sort, filter | Positive | UI | Fail | BUG-058 |
| TC-158 | Verify the price range slider limits the list to the chosen minimum and maximum | Brief: search, sort, filter | Positive | Manual | Not run |  |

## Checkout (end to end)

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-070 | Verify a guest can add a product, log in during checkout, pay by credit card and then see the order in My Invoices | US3411 Login in checkout | Positive | UI | Pass |  |
| TC-071 | Verify a logged-in customer goes straight to the address step when proceeding to checkout (US3411 UC2) | US3411 Login in checkout | Positive | UI | Pass |  |

## Checkout details

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-072 | Verify the address step prefills the postcode from the customer profile, not "missing value" | US3411 Login in checkout | Negative | UI | Fail | BUG-051 |
| TC-073 | Verify the payment list only offers real payment methods | US3411 Login in checkout | Positive | UI | Fail | BUG-052 |

## Contact

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-074 | Verify a .txt attachment is accepted | US6100 Contact upload | Positive | API | Pass |  |
| TC-075 | Verify a customer cannot list other people's messages (admin inbox) | US3424 Contact form | Negative | API | Pass |  |
| TC-076 | Verify a guest can send a contact message | US3424 Contact form | Positive | API | Pass |  |
| TC-077 | Verify a message of 251 characters is rejected (boundary) | US3424 Contact form | Boundary | API | Pass |  |
| TC-078 | Verify a message of exactly 250 characters is accepted (boundary) | US3424 Contact form | Boundary | API | Pass |  |
| TC-079 | Verify an .exe attachment is rejected | US6100 Contact upload | Negative | API | Pass |  |
| TC-080 | Verify the message is mandatory | US3424 Contact form | Positive | API | Pass |  |
| TC-081 | Verify the subject is mandatory | US3424 Contact form | Positive | API | Pass |  |
| TC-082 | Verify an invalid email address is rejected | US3424 Contact form | Negative | API | Fail | BUG-028 |
| TC-083 | Verify a .jpg attachment is accepted | US6100 Contact upload | Positive | API | Fail | BUG-029 |
| TC-084 | Verify a .pdf attachment is accepted | US6100 Contact upload | Positive | API | Fail | BUG-029 |
| TC-085 | Verify an empty (0 KB) attachment is rejected | US6100 Contact upload | Negative | API | Fail | BUG-030 |
| TC-086 | Verify an attachment larger than 500 KB is rejected | US6100 Contact upload | Negative | API | Fail | BUG-031 |

## Favorites

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-087 | Verify a customer can add a product to favorites and see it in their list | Feature list: Favorites | Positive | API | Pass |  |
| TC-088 | Verify a customer can remove a favorite | Feature list: Favorites | Positive | API | Pass |  |
| TC-089 | Verify adding the same product twice to favorites is rejected | Feature list: Favorites | Negative | API | Pass |  |
| TC-090 | Verify favorites require authentication | Feature list: Favorites | Positive | API | Pass |  |
| TC-091 | Verify a customer cannot read or delete another customer's favorite | Feature list: Favorites | Negative | API | Fail | BUG-033 |

## Invoices and checkout

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-092 | Verify a customer sees their own invoice in the invoice list | US3411 Login in checkout | Positive | API | Pass |  |
| TC-093 | Verify an anonymous caller cannot create an invoice | US3411 Login in checkout | Negative | API | Pass |  |
| TC-094 | Verify an invoice can be created with correct line totals and is returned with an invoice number | US3411 Login in checkout | Positive | API | Pass |  |
| TC-095 | Verify the invoice detail shows address, billing fields and line items | US3411 Login in checkout | Positive | API | Pass |  |
| TC-096 | Verify an anonymous caller cannot list invoices | US3411 Login in checkout | Negative | API | Fail | BUG-006 |
| TC-097 | Verify the invoice list contains only the caller's own invoices | US3411 Login in checkout | Positive | API | Fail | BUG-006 |
| TC-098 | Verify a customer cannot read another customer's invoice by id | US3411 Login in checkout | Negative | API | Fail | BUG-007 |
| TC-099 | Verify the server rejects an invoice whose unit price differs from the catalog price | US3411 Login in checkout | Positive | API | Fail | BUG-014 |
| TC-100 | Verify the server rejects an invoice whose total does not equal the sum of its lines | US3411 Login in checkout | Negative | API | Fail | BUG-015 |
| TC-101 | Verify an invoice line with a negative quantity is rejected | US3411 Login in checkout | Negative | API | Fail | BUG-016 |
| TC-102 | Verify an invoice without items is rejected with 422, not a 500 stack trace | US3411 Login in checkout | Negative | API | Fail | BUG-017 |

## Login

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-103 | Verify a customer can log in and lands on My account | US3370 Login | Positive | UI | Pass |  |
| TC-104 | Verify a wrong password keeps the user on the login screen with an error | US3370 Login | Negative | UI | Pass |  |

## Navigation and text

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-105 | Verify the main menu link is spelled "Contact" | US3424 Contact form | Positive | UI | Fail | BUG-040 |
| TC-106 | Verify the sort control label reads "Sort" | Feature list: navigation and text | Positive | UI | Fail | BUG-040 |
| TC-107 | Verify the search button reads "Search" | Brief: search, sort, filter | Positive | UI | Fail | BUG-040 |
| TC-108 | Verify no category menu item shows the text "UNDEFINED" | Feature list: navigation and text | Positive | UI | Fail | BUG-043 |
| TC-109 | Verify the contact subject list only contains real subjects | Feature list: navigation and text | Positive | UI | Fail | BUG-056 |
| TC-110 | Verify a guest can send a message through the contact form and sees a confirmation | Feature list: navigation and text | Positive | UI | Fail | BUG-059 |

## Payment check

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-111 | Verify payment method "bank-transfer" is accepted | US3207 Payment (basic methods) | Positive | API | Pass |  |
| TC-112 | Verify payment method "buy-now-pay-later" is accepted | US3207 Payment (basic methods) | Positive | API | Pass |  |
| TC-113 | Verify payment method "cash-on-delivery" is accepted | US3207 Payment (basic methods) | Positive | API | Pass |  |
| TC-114 | Verify payment method "credit-card" is accepted | US3207 Payment (basic methods) | Positive | API | Pass |  |
| TC-115 | Verify payment method "gift-card" is accepted | US3207 Payment (basic methods) | Positive | API | Pass |  |
| TC-116 | Verify an unknown payment method is rejected | US3207 Payment (basic methods) | Negative | API | Fail | BUG-018 |

## Registration

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-117 | Verify a customer can register with valid details | Brief: registration rules | Positive | API | Pass |  |
| TC-118 | Verify a duplicate email is rejected with 409 | Brief: registration rules | Negative | API | Pass |  |
| TC-119 | Verify a password of exactly 9 characters is accepted (boundary) | Brief: registration rules | Boundary | API | Pass |  |
| TC-120 | Verify registration is rejected for a customer one day short of 18 | Brief: registration rules | Boundary | API | Pass |  |
| TC-121 | Verify registration is rejected for a customer under 18 | Brief: registration rules | Negative | API | Pass |  |
| TC-122 | Verify registration is rejected for digits in first name | Brief: registration rules | Negative | API | Pass |  |
| TC-123 | Verify registration is rejected for digits in last name | Brief: registration rules | Negative | API | Pass |  |
| TC-124 | Verify registration is rejected with 422 when address is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-125 | Verify registration is rejected with 422 when city is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-126 | Verify registration is rejected with 422 when country is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-127 | Verify registration is rejected with 422 when email is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-128 | Verify registration is rejected with 422 when first_name is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-129 | Verify registration is rejected with 422 when last_name is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-130 | Verify registration is rejected with 422 when password is missing | Brief: registration rules | Negative | API | Pass |  |
| TC-131 | Verify the registered user is returned without a role of admin | Brief: registration rules | Negative | API | Pass |  |
| TC-132 | Verify the registration response does not return the password hash | Brief: registration rules | Negative | API | Fail | BUG-002 |
| TC-133 | Verify a password shorter than 9 characters is rejected | Brief: registration rules | Boundary | API | Fail | BUG-023 |
| TC-134 | Verify an email without a valid format is rejected | Brief: registration rules | Negative | API | Fail | BUG-023 |
| TC-135 | Verify the duplicate-email error does not reveal a password hint | Brief: registration rules | Negative | API | Fail | BUG-025 |
| TC-136 | Verify registration accepts a customer who turns 18 today (boundary) | Brief: registration rules | Boundary | API | Fail | BUG-035 |
| TC-137 | Verify registration is rejected with 422 when dob is missing | Brief: registration rules | Negative | API | Fail | BUG-036 |
| TC-138 | Verify names with umlauts and apostrophes are accepted (O'Neil, Jürgen) | Brief: registration rules | Positive | API | Fail | BUG-039 |
| TC-162 | Verify registration and login with a Google or GitHub account (US3288, US6110) | US3288 / US6110 | Positive | Manual | Not testable here (no social sign-in) |  |

## Security hygiene

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-139 | Verify the status endpoint responds | Brief: security | Positive | API | Pass |  |
| TC-140 | Verify application logs are not publicly readable | Brief: security | Negative | API | Fail | BUG-001 |

## Users

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-141 | Verify a customer cannot update another customer (403) | Brief: customer privacy | Negative | API | Pass |  |
| TC-142 | Verify a profile update is saved (visible when reading the user by id) | Brief: customer privacy | Positive | API | Pass |  |
| TC-143 | Verify an anonymous caller cannot list users | Brief: customer privacy | Negative | API | Pass |  |
| TC-144 | Verify the admin can list users | Brief: customer privacy | Positive | API | Pass |  |
| TC-145 | Verify /users/me does not expose the password hash | Brief: customer privacy | Negative | API | Fail | BUG-002 |
| TC-146 | Verify the admin user list does not expose password hashes | Brief: customer privacy | Negative | API | Fail | BUG-002 |
| TC-147 | Verify a customer cannot read another customer's profile by id | Brief: customer privacy | Negative | API | Fail | BUG-004 |
| TC-148 | Verify /users/me does not expose internal flags to the customer (enabled, failed_login_attempts) | Brief: customer privacy | Negative | API | Fail | BUG-005 |
| TC-149 | Verify a customer cannot list all users (admin only) | Brief: customer privacy | Negative | API | Fail | BUG-005 |
| TC-150 | Verify a customer deleting another user gets 403 Forbidden, not 401 | Brief: customer privacy | Negative | API | Fail | BUG-013 |
| TC-151 | Verify a changed password is stored hashed, not as the plain text the user typed | Brief: customer privacy | Negative | API | Fail | BUG-026 |
| TC-152 | Verify /users/me reflects a first name update immediately | Brief: customer privacy | Positive | API | Fail | BUG-027 |
| TC-153 | Verify /users/me reflects an address and city update immediately | Brief: customer privacy | Positive | API | Fail | BUG-027 |
| TC-154 | Verify an admin can search users by full email address | Brief: customer privacy | Positive | API | Fail | BUG-038 |

## Checkout

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-155 | Verify the whole checkout wizard can be completed with the keyboard only | Brief: accessibility | Positive | Manual | Not run |  |

## Accessibility

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-156 | Verify login, checkout and quantity fields have labels a screen reader announces | Brief: accessibility | Positive | Manual | Not run |  |
| TC-157 | Verify product images have alt text | Brief: accessibility | Positive | Manual | Not run |  |

## Invoices

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-159 | Verify an order confirmation email is received after checkout | Brief: checkout | Positive | Manual | Not run (mail not reachable on hosted app) |  |

## Language

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-160 | Verify the Chinese UI language and Big5-HKSCS charset (US3203) | US3203 | Positive | Manual | Not testable here (not deployed) |  |

## Payment

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-161 | Verify China Pay is selectable for users in China and pays via XBO-China-Pay-SD0923 (US3207) | US3207 | Positive | Manual | Not testable here (not deployed) |  |

## Admin

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-163 | Verify an admin can disable and enable a user and the user sees 'Account disabled' (US6120) | US6120 | Positive | Manual | Not testable here (no UI or API toggle found) |  |

## Security

| ID | Test description | Story or rule | Type | Layer | Status | Bug |
|---|---|---|---|---|---|---|
| TC-164 | Verify the vulnerable Auth library is replaced (US3490) and the ORM is upgraded (US5003) | US3490 / US5003 | Positive | Manual | Not testable here (internal changes) |  |
