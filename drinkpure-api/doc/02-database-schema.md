# 02: Database Schema and Bootstrap

The [migration](../db/migrations/202612070001_drinkpure.sql) creates a private schema and commits as one change. The API uses parameterized queries. Company, location, order, delivery, payment, and quote relationships are enforced with Postgres keys. Domain validation and the transaction lock protect transitions that span several rows.

## 1. Provision the administrator and drivers

Follow the [account setup guide](../../doc/18-account-roles-and-user-flows.md) to grant the first administrator access. Administrators can grant staff and company access from the application. Add real delivery assignees to the driver roster before scheduling deliveries.

```sql
insert into drinkpure.drivers (id, name) values ('driver-01', '<actual assignee name>');
```

Use `active = false` to remove a driver from assignment choices. Existing delivery events preserve the recorded assignee. Keep the `drinkpure` schema out of Supabase's exposed Data API schemas.

For a dedicated login named `drinkpure_backend`, provision the role through the database administration workflow and grant access after applying all migrations.

```sql
grant usage on schema drinkpure to drinkpure_backend;
grant select on all tables in schema drinkpure to drinkpure_backend;
grant update on drinkpure.workspace_lock to drinkpure_backend;
grant insert, update on drinkpure.companies, drinkpure.contacts, drinkpure.locations,
  drinkpure.orders, drinkpure.deliveries, drinkpure.adjustments, drinkpure.bills,
  drinkpure.payments, drinkpure.audit, drinkpure.quotes, drinkpure.email_outbox,
  drinkpure.customer_profiles, drinkpure.customer_memberships, drinkpure.account_email_jobs
  to drinkpure_backend;
grant insert on drinkpure.access_audit to drinkpure_backend;
grant insert (user_id, active), update (active) on drinkpure.staff to drinkpure_backend;
```

## 2. Stored and derived values

Company and transaction records retain the relevant address, quantities, and agreed price snapshots. Shipment lines and event timelines stay inside the delivery payload. The API derives reservations, in-transit quantities, accepted bill lines, balances, and month boundaries from those records. The start of the month and delivery date use Asia/Kolkata. Bill amounts use integer paise.

## 3. Email outbox

There is one `email_outbox` row per quote. Inspect attempts, next retry time, sent time, and provider ID when diagnosing delivery. Before requeuing an exhausted job, confirm in Resend whether its idempotency key already produced a message.
