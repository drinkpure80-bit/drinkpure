# 09: Admin Live Delivery Status

> DrinkPure admin portal, Phase 1. Proposed routes: `/admin/deliveries` and `/admin/deliveries/:deliveryId`.
> Related files: [05-admin-dashboard.md](05-admin-dashboard.md), [07-admin-stock.md](07-admin-stock.md), [08-admin-orders.md](08-admin-orders.md), [10-admin-billing-and-payments.md](10-admin-billing-and-payments.md).

---

## 1. Purpose

The dispatch board shows the latest known status of each stop. Authorized staff can update a delivery from desktop or mobile. The board polls for accepted updates. The Dashboard reads the same data on navigation or refresh. Phase 1 tracks status events rather than GPS coordinates. The dated orders, deliveries, line items, and event history all come from shared Postgres records through the API.

---

## 2. Pages and controls

| View                   | Includes                                                                                                | Staff actions                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dispatch board         | Delivery reference, company and office, assigned person, arrival window, latest status, and last update | Filter by date, status, company, assignee, or delayed stops                    |
| Delivery detail        | Order link, delivery address, instructions, planned quantities, actual outcome, and event timeline      | Assign, dispatch, complete, mark failed, or update the schedule as permitted   |
| Reconciliation details | Quantities dispatched, delivered, returned, damaged, or pending                                         | Record the outcome of undelivered units and review any related stock movements |

On narrow screens, show status, office, window, and the next available action first. Staff can expand the stop details or open the full timeline.

---

## 3. Status and quantity transitions

| Status           | What it means                                                        | Effect                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scheduled        | The delivery is linked to a confirmed order and has a planned window | The shipment stays reserved until dispatch                                                                                                           |
| Out for delivery | Staff confirm the quantities leaving storage                         | The relevant reservation is consumed and units move into transit                                                                                     |
| Delivered        | Staff record the quantities the customer accepted                    | Accepted units leave transit and contribute to the company’s monthly bill using the actual delivery date. A stop can have a partial delivery outcome |
| Failed           | The delivery could not be completed                                  | Staff record a reason. Any goods already dispatched remain pending reconciliation until their physical outcome is known                              |
| Cancelled        | The planned stop will not go ahead                                   | Cancel before dispatch. If stock has left storage, record the failed or returned outcome through reconciliation                                      |

Delay is a visible flag based on the delivery window and current status. Changing a window adds an event to the timeline. If a failed stop needs another attempt, create a new scheduled delivery for the remaining order quantity.

---

## 4. How live updates work

1. Staff open a stop and submit a valid status change or quantity update.
2. The portal validates the change, saves the timestamped event, and updates stock and fulfilment as required by that action.
3. The board, company profile, order detail, and Dashboard read the latest accepted status from the same delivery record.
4. Show the latest successful refresh time. If a connection drops or an update fails, display the last confirmed state and a retry option. Do not show a pending local change as confirmed.
5. Save the actor, time, and reason where applicable. When a correction affects stock or issued billing, send it through the relevant correction workflow.

### Connection to monthly reporting

- Record the actual date and time when the customer accepted the delivery. Billing groups verified quantities by that date, excluding future, failed, and undelivered quantities from the bill as of today.
- Include each verified delivery line once. Repeated status events should leave monthly bill totals unchanged unless a verified correction changes the quantity.
- The monthly ordered-bottle count continues to use the order placement date. Changing the delivery schedule or confirming the received quantity does not move or recalculate the placed order.

Example: ten cases of 12 were ordered this month. If eight are accepted today, the company still shows **120 bottles ordered**, while its bill as of today includes only **eight cases** at the agreed case rate.

---

## 5. Data models

| Model           | Core fields                                                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Delivery`      | ID, reference, order ID, office or address snapshot, planned window, assignee, current status, actual delivery timestamp, and latest event time |
| `DeliveryLine`  | Delivery ID, order line ID, planned and dispatched quantities, delivered quantity, and reconciliation outcomes                                  |
| `DeliveryEvent` | Delivery ID, event type, prior and resulting state or quantities, timestamp, actor, reason or notes                                             |

The transport for live updates can be selected during implementation. The design requires a consistent event history, status freshness, and protection against duplicate updates.

**Done when:** dispatch, delivery, delay, failure, and partial delivery appear accurately on the board. Staff can open the underlying order and verify exactly which quantities were delivered or remain unresolved.

## API binding

The dispatch board polls the workspace every 20 seconds while visible and offers a manual refresh. Start by provisioning the driver roster in Postgres. Order stops use the same command endpoint for schedule, dispatch, acceptance and reconciliation. See the [API overview](11-api-overview.md).
