# 12: Database Overview

## 1. What Postgres owns

Supabase Auth owns user identities under `auth.users`. A separate `drinkpure.staff` row grants access to the operations portal. Operational tables live in the private `drinkpure` schema. The API uses a server-only database connection.

| Record | Connects to |
| --- | --- |
| Companies | Contacts, delivery locations, orders, and monthly bills |
| Products | Stock adjustments and the product snapshots captured on order lines |
| Orders | One company, an office that belongs to that company, and one or more delivery stops |
| Deliveries | An order and its planned, dispatched, accepted, returned, and damaged quantities |
| Bills | One company and billing month, with delivery and order references on accepted lines |
| Payments | One bill and a unique reference on that bill |
| Quotes | One queued internal email notification |

Each operational record has its own row. Frequently joined IDs are backed by foreign keys. Line, event, and address snapshots are stored with their parent so the API can preserve the Phase 1 data model and validate a change in a single transaction.

## 2. How a delivery affects billing

1. Order confirmation captures the original selling unit, agreed rate, bottle conversion, and address.
2. Confirmed quantities reserve stock. A dispatch moves the shipped quantity out of the warehouse count and into transit.
3. Staff record what the customer accepted. The API counts those units once against the actual acceptance date, even when the placed order belongs to another month.
4. The API groups accepted lines by company and business month. Payments change the balance and staff can separately update last month's settlement flag.
5. Each mutation holds a database lock across validation, changed records, and the audit entry. Two concurrent commands cannot both spend the same available stock.

## 3. Initial data

The migration adds the four catalog SKUs and the warehouse. Stock starts at zero. Add real staff and the active driver roster, create companies and offices, and record opening stock through the admin portal. Example companies and transaction histories exist only in automated tests. See the [schema and permissions](../drinkpure-api/doc/02-database-schema.md).
