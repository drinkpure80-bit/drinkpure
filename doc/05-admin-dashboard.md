# 05: Admin Dashboard

> DrinkPure admin portal, Phase 1. Proposed route: `/admin`.
> Related files: [04-admin-portal-overview.md](04-admin-portal-overview.md), [07-admin-stock.md](07-admin-stock.md), [09-admin-live-delivery-status.md](09-admin-live-delivery-status.md), [10-admin-billing-and-payments.md](10-admin-billing-and-payments.md).

---

## 1. Purpose

The dashboard is the starting point for the workday. It shows which deliveries need attention, where stock is low, and what bills are overdue. Each count opens the list that explains it.

---

## 2. Page layout

| Section                    | Shows                                                                                                                            | Opens                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Today’s deliveries         | Scheduled, out for delivery, completed, and failed stops for the selected day                                                    | Live deliveries with date and status filters                            |
| Delivery exceptions        | Passed arrival windows, failed stops, and completed stops with unresolved quantities                                             | The delivery list or the affected stop                                  |
| Low stock                  | Products with available quantity at or below their reorder threshold                                                             | Stock filtered to low availability                                      |
| Orders needing attention   | Confirmed orders awaiting dispatch and orders with an outstanding quantity                                                       | Orders with the matching filter                                         |
| Bottles ordered this month | Bottle totals from orders placed this month through today, across companies or for the selected company                          | Orders filtered to the company and placement month                      |
| Bills as of today          | Current-month billed amount from quantities accepted on delivery, with recorded payments and remaining balances shown separately | Billing filtered to the current month                                   |
| Last month’s bills         | Count of previous-month bills flagged **Settled** or **Not settled**                                                             | Billing filtered to the previous month and the selected settlement flag |
| Outstanding bills          | Open balance on issued monthly bills. Show overdue balance separately                                                            | Bills filtered to outstanding or overdue records                        |
| Recent activity            | Latest delivery updates, stock adjustments, issued monthly bills, and payments visible to the signed-in role                     | The record behind each event                                            |

On desktop, put summary counts above attention lists. On mobile, stack the summaries and show deliveries and stock exceptions before recent activity.

---

## 3. How it works

- The dashboard reads shared Postgres records through the API. Build the monthly totals with the same calculations as the company profile and Billing. Keep sample counts and balances out of the Dashboard page.
- Count bottles from orders by **placement date**. Bill totals use **accepted delivery dates and quantities**. A settlement flag change on a previous bill updates the corresponding Dashboard count.
- Define **today** using the configured business timezone. Display the last successful refresh time beside time-sensitive delivery data.
- A delivery becomes delayed when its planned window has passed and it is still scheduled or out for delivery. A failed stop appears under the failed filter.
- Low-stock checks use **available** stock after reservations. Outstanding billing totals use the balance after applied payments.
- If a live refresh fails, keep the last known values visible with a stale indicator and a retry action. Distinguish this state from a real count of zero.
- Apply staff permissions to both the summaries and the linked lists. A user should never see a count for records they cannot open.

---

## 4. Data models

There is no standalone Dashboard model in Phase 1. This page reads:

| Source                                   | Dashboard fields                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `Order`, `OrderLine`, and `Product`      | Placement date, quantity ordered, bottle conversion, state, and unfulfilled quantities             |
| `Delivery` and `DeliveryEvent`           | Window, state, quantities, and latest update                                                       |
| `StockMovement` and `StockReservation`   | Available balances and recent changes by product and location                                      |
| `MonthlyBill`, `BillLine`, and `Payment` | Billing month, delivered amounts, previous bill settlement flag, payments, and outstanding balance |

**Done when:** monthly bottle totals, current billed amounts, and previous-month settlement counts match their filtered lists. A delivery updates the bill based on accepted quantities, and changing a previous bill flag updates the matching summary. Empty and stale states remain distinguishable.

## API binding

The UI requests `GET /v1/admin/dashboard` with an optional company ID. The API reads authorized Postgres records and returns stock warnings, current delivery status and monthly KPIs. The dashboard links into the corresponding filtered module and offers a manual refresh. See the [API overview](11-api-overview.md).
