# 02: Database Schema and Bootstrap

The [migration](../db/migrations/202612070001_drinkpure.sql) creates a private schema and commits as one change. The API uses parameterized queries. Company, location, order, delivery, payment, and quote relationships are enforced with Postgres keys. Domain validation and the transaction lock protect transitions that span several rows.

## 1. Provision staff and drivers

After creating the staff member in Supabase Auth, use the copied UUID. Replace placeholder values with your own account and roster.

```sql
insert into drinkpure.staff (user_id) values ('<supabase-user-uuid>');
insert into drinkpure.drivers (id, name) values ('driver-01', '<actual assignee name>');
```

Use `active = false` to remove a driver from assignment choices or revoke a staff user's admin access. Existing delivery events keep their recorded assignee. The application connection requires schema usage and table read/write grants. Keep this schema out of Supabase's exposed Data API schemas.

For a dedicated backend login named `drinkpure_backend`, provision the role through the database administration workflow and grant access after the migration.

```sql
grant usage on schema drinkpure to drinkpure_backend;
grant select on all tables in schema drinkpure to drinkpure_backend;
grant update on drinkpure.workspace_lock to drinkpure_backend;
grant insert, update on drinkpure.companies, drinkpure.contacts, drinkpure.locations,
  drinkpure.orders, drinkpure.deliveries, drinkpure.adjustments, drinkpure.bills,
  drinkpure.payments, drinkpure.audit, drinkpure.quotes, drinkpure.email_outbox
  to drinkpure_backend;
```

## 2. Stored and derived values

Company and transaction records retain the relevant address, quantities, and agreed price snapshots. Shipment lines and event timelines stay inside the delivery payload. The API derives reservations, in-transit quantities, accepted bill lines, balances, and month boundaries from those records. The start of the month and delivery date use Asia/Kolkata. Bill amounts use integer paise.

## 3. Email outbox

There is one `email_outbox` row per quote. Inspect attempts, next retry time, sent time, and provider ID when diagnosing delivery. Before requeuing an exhausted job, confirm in Resend whether its idempotency key already produced a message.
