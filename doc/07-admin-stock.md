# 07: Admin Stock

> DrinkPure admin portal, Phase 1. Proposed routes: `/admin/stock` and `/admin/stock/movements`.
> Related files: [04-admin-portal-overview.md](04-admin-portal-overview.md), [08-admin-orders.md](08-admin-orders.md), [09-admin-live-delivery-status.md](09-admin-live-delivery-status.md).

---

## 1. Purpose

Stock shows how much sellable water is in storage, how much is committed to orders, and how much is on the road. Staff can trace any quantity change back to a stock action, order, or delivery.

Read the Phase 1 product list, storage locations, reservations, and stock movements from shared Postgres records through the API. The migration installs the four DrinkPure SKUs. Record quantities in selling units so orders, warehouse counts, and billing agree.

| Product              | Selling unit |
| -------------------- | ------------ |
| 20L dispenser jar    | Jar          |
| 1L desk bottle       | Case of 12   |
| 500ml meeting bottle | Case of 24   |
| 330ml glass bottle   | Crate of 24  |

Returned empty jars and damaged containers should be tracked separately from sellable filled stock when recorded. Store the number of bottles per case or crate on the fixture product record. The monthly ordered-bottle total uses that conversion, while the stock ledger stays in selling units. Track 20L jars separately from bottles.

---

## 2. Pages and controls

| View                    | Includes                                                                                   | Staff actions                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Stock overview          | Product, storage location, on hand, reserved, available, in transit, and reorder threshold | Search by product, filter by location or low stock, open the movement history |
| Stock movement log      | Time, product, location, movement type, quantity, linked record, and staff member          | Filter by date or movement type, open an order or delivery                    |
| Receive or adjust stock | Product, quantity, location, reason, and reference                                         | Record receipts, physical counts, damages, and confirmed returns              |

---

## 3. Stock definitions

| Balance    | Meaning                                                                               |
| ---------- | ------------------------------------------------------------------------------------- |
| On hand    | Sellable units physically available in the storage location, including reserved units |
| Reserved   | On-hand units committed to confirmed orders and awaiting dispatch                     |
| Available  | On hand minus reserved                                                                |
| In transit | Units dispatched that are still awaiting a delivery or reconciliation outcome         |

A reservation does not remove units from the warehouse count. Dispatch reduces both on hand and reserved and increases in transit. Recording delivered units clears the applicable transit quantity. A physical return is recorded separately and adds back only sellable units that have reached storage.

---

## 4. How it works

1. Staff record stock receipt with quantity, product, and location.
2. The Orders module checks availability and creates reservations on confirmation.
3. Dispatch uses the reservation for that shipment. A partial dispatch uses only the shipped quantity, leaving the remainder reserved or released through an explicit action.
4. Each delivery records delivered, returned-to-stock, damaged, or unresolved quantities. Undelivered items remain traceable until reconciled.
5. Correct a mistake with an adjustment that records the actor and reason. The original movement remains in the log.

Example: begin with 100 jars on hand. Reserving 20 leaves 100 on hand, 20 reserved, and 80 available. Dispatch leaves 80 on hand and 20 in transit. Delivering 18 leaves two in transit until their outcome is confirmed. If both return in sellable condition, stock on hand becomes 82.

---

## 5. Data models

| Model              | Core fields                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `Product`          | Existing SKU, display name, selling unit, bottle count per pack, and whether the unit counts toward bottle totals |
| `StockLocation`    | ID, label, active status                                                                                          |
| `StockReservation` | Order line, product, location, reserved quantity, dispatched or released quantity, state                          |
| `StockMovement`    | Product, location, signed quantity or transition, movement type, source record, time, staff member, reason        |

Keep balance updates consistent with their source action. Reserving stock, dispatching a stop, or receiving a return should be recorded once even when staff retry an action.

**Done when:** the overview and movement log agree after receipt, reservation, partial dispatch, delivery, and return. Staff can explain every balance using linked records.

## API binding

The Stock screens read the authenticated workspace. The database starts with a warehouse and four SKUs. A staff member records opening stock as a receipt. The API recomputes stock balances after each receipt, reservation, dispatch, or physical reconciliation. See the [API overview](11-api-overview.md).
