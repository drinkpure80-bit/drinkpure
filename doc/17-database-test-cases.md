# 17: Database Test Cases

These cases cover the private `drinkpure` schema and database-backed operations. Use the [migration](../drinkpure-api/db/migrations/202612070001_drinkpure.sql) and [schema guide](../drinkpure-api/doc/02-database-schema.md) as the source of truth. **Automated** means the existing integration suite exercises the result through the API or queries the database directly. **Planned** identifies independent constraint and transaction checks. **Hosted** requires a dedicated Supabase test project.

## Setup

- Run `npm --prefix drinkpure-api test` for [integration tests](../drinkpure-api/test/api-integration.test.ts). The harness creates disposable embedded Postgres and applies the real migration.
- For direct SQL checks, use a disposable database or transaction and roll back test inserts. Run permission checks with the actual role under test. Hosted checks use a test Supabase project and synthetic data.
- Use distinct company, office, order, delivery, bill, payment, and quote IDs. Check affected rows before and after each case.

## Migration and access

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| DB-01 | Apply the migration to an empty database with the Auth schema available. Read the workspace. | Tables initialize and the workspace exposes four catalog products, one warehouse, and no company records. | Automated |
| DB-02 | Inspect the seeded SKU units, bottle conversions, and the workspace lock. | Jar, case, case, and crate are present with 0, 12, 24, and 24 bottles per selling unit. Lock row 1 exists. Starting sellable stock is zero. | Planned |
| DB-03 | Insert a staff row for an existing Auth user, then test staff access before and after setting `active` to false. Try a staff insert with a nonexistent Auth UUID. | Active staff can read admin data. Disabled staff cannot. The orphan UUID insert fails its foreign key. | Automated for active/inactive via API. Direct constraint check planned. |
| DB-04 | Query or write to the private schema as a public/anonymous role, then repeat permitted operations with the dedicated backend role. | Anonymous access fails. The backend role can execute its configured queries and cannot change staff records or schema definitions. | Planned / Hosted |
| DB-05 | Run health and authenticated read/write operations using the hosted TLS connection. | Render connects to the migrated private schema with certificate verification and accepted writes can be read back. | Hosted |

## Constraints and record relationships

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| DB-06 | Insert a record with a primary ID that differs from or is absent in its JSON payload. Try repeating a primary key. | The payload identity check or primary key rejects the invalid insert. | Planned |
| DB-07 | Insert a contact or location with a missing company. Insert an order for company A that references an office belonging to company B. | The relevant foreign key rejects each write, including the compound company/office relationship. | Planned |
| DB-08 | Insert a delivery for a missing order, a stock adjustment for an unknown product, or a payment for a missing bill. | The order, product, and bill foreign keys reject the orphan rows. | Planned |
| DB-09 | Insert bills with an invalid month, a missing company, or duplicate company/month values under different IDs. | Month validation, the foreign key, and the uniqueness constraint reject the respective inserts. | Planned |
| DB-10 | Pay the same bill twice with references that differ only by case. Use that reference on a separate bill. | The first bill only permits one normalized reference. The same reference is permitted across different bills. | Automated for duplicate reference via API. Direct mixed-case and separate-bill variants planned. |
| DB-11 | Archive a company or office with completed orders, then edit an office used by an older order. | Archive preserves IDs and links. Historical order snapshots retain the address captured on creation or confirmation. | Planned for persistence. Address snapshot covered in domain tests. |
| DB-12 | Insert duplicate driver names and attempt to create a warehouse with an ID other than `main`. | Duplicate driver names and additional warehouse IDs are rejected by the current schema. | Planned |

## Atomicity, history, and projections

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| DB-13 | Submit a valid receipt twice with the same command UUID. Check the stock movement, available balance, and audit rows. | One movement remains and repeating the request returns the existing record ID. Audit history contains one row for the command. | Automated for returned result. Direct audit row count planned. |
| DB-14 | Submit two simultaneous confirmations for the last available units from independent database connections. | The workspace lock serializes validation and writes. At most one confirmation succeeds when both quantities cannot fit, and inventory remains consistent. | Planned |
| DB-15 | Trigger a controlled failure after writing one record inside a multi-record transaction. | Records written before the failure and their audit entry are rolled back. Retrying a corrected request can commit. | Planned |
| DB-16 | Confirm an order for ten cases, dispatch it, accept eight, and reconcile two sellable returns. Read delivery lines and the linked bill. | Original quantities remain intact, accepted quantities contribute to a single bill, and unresolved units decrease on reconciliation. | Automated through API integration |
| DB-17 | Place an order before the India business-month boundary and accept it after the boundary. Re-read the order and bill projections. | The order contributes to the placement month's volume. Accepted units contribute to the next month's bill. | Automated in domain calculations. Persisted month rollover planned. |
| DB-18 | Record a payment and flip the previous-month settlement flag. Compare payment rows, bill totals, and audit history before and after. | The payment changes balance once. The flag updates separately and retains its actor and timestamp. | Planned as a combined persistence check. Payment persistence covered through API. |
| DB-19 | Restart the API after saving an order, stock adjustment, and payment. Re-read them from the same hosted database. | IDs, audit data, and balances survive the process restart. | Hosted |

## Quotes and email outbox

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| DB-20 | Submit a quote, replay the same ID, and inspect the linked outbox. Attempt an outbox insert for an unknown quote or a second outbox row for the same quote. | The accepted quote has one job. Duplicate or orphan outbox entries are rejected. | Automated for replay and notification behavior. Direct constraint checks planned. |
| DB-21 | Force the outbox insert to fail in a controlled test while accepting a quote. | The transaction rolls back both writes, leaving no quote without a job. | Planned |
| DB-22 | Process a successful job, check the provider ID, then poll again. | The row stores the provider ID and successful jobs are skipped on later polls. | Automated |
| DB-23 | Run two workers against one pending job. Repeat with a failing transport and examine attempts and next retry time. | Only one worker claims the row per attempt. Failed jobs can retry after the scheduled time and stop after the configured attempt limit. | Planned |

Related cases [UI](15-ui-test-cases.md) · [API](16-api-test-cases.md)
