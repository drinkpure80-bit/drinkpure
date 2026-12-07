# 16: API Test Cases

Contract reference [DrinkPure API](../drinkpure-api/doc/01-api-reference.md). Run `npm --prefix drinkpure-api test` for the existing integration and domain tests. **Automated** identifies assertions already in the suite. **Planned** identifies additional checks to execute or automate. **Hosted** requires the configured services.

Use an isolated database initialized with the migration, an active and an inactive staff identity, a valid internal API key, and a controllable business clock. Use new command UUIDs except when testing a retry. Assertions on money use integer paise. An invalid request shape is a 400. A valid command that violates a business rule returns 200 with `ok: false` and a message.

## Health, authentication, and reads

| ID | Request or action | Expected result | Coverage |
| --- | --- | --- | --- |
| API-01 | Send `GET /health` against an initialized database without credentials. | 200 with `{ "ok": true }`. | Automated |
| API-02 | Call a protected endpoint without the service key, with an invalid bearer, and as inactive staff. | 401 in each case. | Automated |
| API-03 | Send wrong credentials and then valid active staff credentials to `POST /v1/auth/sign-in`. Send a valid token to `POST /v1/auth/refresh`. | Wrong credentials return 401. Successful sign-in and refresh return 200. | Automated |
| API-04 | Exercise the Supabase Auth adapter using a controlled transport. | Password sign-in targets the password grant and user verification sends the access token as a bearer. | Automated |
| API-05 | Call `GET /v1/auth/me` with a valid session. Call `POST /v1/auth/sign-out` and attempt refresh with the revoked provider session. | Identity response includes the staff email. Sign-out requests provider revocation. The revoked refresh fails against the real provider. | Planned / Hosted |
| API-06 | Load `GET /v1/admin/workspace` on an initialized empty workspace. | 200 with four operational products and an empty company list. | Automated |
| API-07 | Load dashboard, companies, and profile for a two-office company. Include an account without a previous bill and one whose previous bill is unsettled. | Company-level order and billing totals match across reports. A missing bill is distinguishable from an unsettled bill. Company scoping leaves warehouse stock totals global. | Automated in report tests |
| API-08 | Request the profile endpoint for a company ID that does not exist. | 404 without a profile payload. | Automated |
| API-09 | As active staff, request an unknown endpoint. Submit malformed JSON, an invalid UUID, or an invalid command shape. | Unknown endpoint returns 404. Invalid command bodies return 400 without changing records. | Planned |
| API-10 | Make the database or provider unavailable in a controlled test. Check response headers on a successful admin read. | Dependency failure returns 503 with a generic message. Admin responses use `Cache-Control: private, no-store`. | Planned |

## Commands and calculations

Commands use `POST /v1/admin/commands`.

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| API-11 | Create a company and office, receive stock, confirm an order, and read back the linked workspace. | Commands return record IDs and the order is present in the workspace. | Automated |
| API-12 | Retry a stock receipt with the same UUID and body. Change the quantity while keeping the UUID, then retry as a different staff identity. | Same actor and body return the original result. A different payload or actor is rejected. | Automated for same actor replay and changed payload. Cross-actor case planned. |
| API-13 | Run `company`, `contact`, `archive-contact`, `archive-company`, `location`, and `archive-location` with valid inputs, then try to edit another company's office or archive the only default contact. | Valid changes save and remain linked. Invalid ownership and default-contact actions return a business rejection. | Planned beyond basic creation in API-11 |
| API-14 | Save a draft, confirm against stock, and try a quantity beyond available units. | Drafts leave stock available and are excluded from ordered volume. Confirmation reserves stock. Overselling is rejected. | Automated in domain tests |
| API-15 | Confirm with an archived or mismatched office, duplicate SKU, future placement date, or requested date before placement. Edit a previously confirmed order. | Each command is rejected and the existing order remains intact. | Planned |
| API-16 | Record each stock kind with valid amounts. Try a no-op count, excessive damage, or an empty-jar movement for a bottle SKU. | Valid movements produce their stock changes. Empty 20 L jars leave sellable balances unchanged. Invalid adjustments are rejected. | Automated for empty-jar separation. Other variants planned. |
| API-17 | Schedule ten cases, dispatch the stop on its date, accept eight, then reconcile two sellable returns. Read profile and workspace. | The order remains 120 bottles. Eight cases are billed once at the agreed rate. The other two cases are reconciled and linked to the stop. | Automated |
| API-18 | Schedule on a draft, use an inactive driver, overbook a line, dispatch a future stop, or reschedule a dispatched stop. | Each command is rejected without committing a new stop or transition. | Planned |
| API-19 | Cancel a scheduled stop and record failure on another dispatched stop. Try an outcome exceeding transit or a reconciliation with missing lines. | Valid status transitions are recorded. Invalid outcomes are rejected. | Planned |
| API-20 | Close a remainder after reconciliation. Try closing while a scheduled or in-transit quantity remains. | A clean remainder can close while historic ordered volume and billed quantity stay intact. A stop or stock still awaiting reconciliation prevents closing. | Automated for valid closure in domain tests. Rejection variant planned. |
| API-21 | Place in one business month, deliver in the next, and edit an office after creating an order. Test a month boundary in Asia/Kolkata. | Order volume follows placement. Billing follows acceptance. The original order address remains available and month buckets use the business timezone. | Automated in domain and report tests |
| API-22 | Record a ₹100 payment on an outstanding bill, repeat the reference, and try an overpayment or invalid payment date or method. | The valid payment reduces the balance once. Duplicate references and invalid payments are rejected. | Automated for valid and duplicate payments. Validation variants planned. |
| API-23 | Update the previous-month settlement flag. Try changing the current-month bill or a bill held by a different company. | The valid flag appears across reports without changing payments. The invalid target is rejected. | Automated for cross-report flag behavior. Command target variants planned. |

## Quotes and email

| ID | Request or action | Expected result | Coverage |
| --- | --- | --- | --- |
| API-24 | Submit a valid quote to `POST /v1/quotes`, replay its ID and payload, then change the payload under the same ID. | Responses are 201, 200, then 409. One quote and one job are retained. | Automated |
| API-25 | Submit eight distinct quotes from one test source within an hour, then submit a ninth. Try an invalid quote and an oversized request separately. | The ninth receives 429. Invalid or oversized submissions receive 400. Rejected attempts create no notification job. | Planned |
| API-26 | Process a queued quote with a controlled Resend response. Poll again after success. | An internal email uses the submitter as reply-to, stores the provider ID, and is sent once. | Automated |
| API-27 | Simulate a delivery failure, then verify retry eligibility and attempt limits. Run a real test delivery with a verified sender. | A failed attempt remains pending until the retry time and stops retrying after six attempts. The hosted test records a real provider ID and arrives in the designated inbox. | Planned / Hosted |

Related cases [UI](15-ui-test-cases.md) · [Database](17-database-test-cases.md)
