# 08: Admin Orders

> DrinkPure admin portal, Phase 1. Proposed routes: `/admin/orders`, `/admin/orders/new`, and `/admin/orders/:orderId`.
> Related files: [06-admin-companies.md](06-admin-companies.md), [07-admin-stock.md](07-admin-stock.md), [09-admin-live-delivery-status.md](09-admin-live-delivery-status.md), [10-admin-billing-and-payments.md](10-admin-billing-and-payments.md).

---

## 1. Purpose

An order records when a company placed it, what it ordered, and when it needs delivery. It is the source for monthly ordered-bottle totals, stock reservations, delivery jobs, and agreed billing rates. Orders and operational product records come from Postgres through the API.

---

## 2. Pages and controls

| View         | Includes                                                                                                                  | Staff actions                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Orders list  | Order number, company, office, date placed, requested delivery date, ordered quantities, status, and fulfilment progress  | Search by order number or company and filter by placement month, requested delivery date, or status   |
| New order    | Company, active office, date placed, requested delivery date or window, product lines, quantities, and agreed unit prices | Save a draft, review totals, and confirm                                                              |
| Order detail | Confirmed address, order lines, pricing, reservations, deliveries, monthly bill links, and activity                       | Prepare a delivery, check outstanding quantities, or cancel the undispatched remainder when permitted |

### Monthly bottle count

Each dated order line shows the product, quantity, selling unit, and, for bottles, the equivalent bottle count. An order of three 1L cases counts as 36 bottles while remaining three cases for stock and billing.

- Sum the quantities on orders placed by the company from the first day of the current business month through today. The requested delivery date and the actual delivery date are recorded separately.
- Exclude drafts and jar lines from the bottle total. The count represents bottles originally ordered. Partial deliveries, cancelled remainders, and later fulfilment updates stay visible on the order and do not replace the recorded placed quantity.
- Use the product’s bottle count per pack from the shared records and keep the conversion used on the order line so historical totals can still be explained.
- The Orders list opened from the Company profile or Dashboard uses the same company and placement-month filters as the displayed count.

---

## 3. How it works

1. Staff choose a company and delivery office, then add products, quantities, and prices. The same form can be opened from a company profile.
2. Saving a draft leaves stock availability unchanged. Confirmation validates the company, office, products, positive quantities, and stock availability. If stock is insufficient, staff see which lines need attention and can keep working in draft.
3. Confirmation reserves the order quantities and captures the delivery address, product descriptions, selling units, bottle conversion, agreed unit prices, and currency for later use. The date the customer placed the order stays distinct from the time staff confirmed it.
4. Staff create one or more delivery records for the confirmed order. Each delivery identifies the order lines and quantities assigned to that trip.
5. Actual delivery outcomes update order fulfilment. If only part of an order is delivered, staff can arrange another stop for the remainder or close the remainder with a reason.
6. Each accepted delivery line contributes to the company’s bill for the month it was delivered, using its agreed order price. The monthly bill links to the delivery and order line.

---

## 4. Proposed order states

| State                          | Meaning                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Draft                          | Editable order awaiting confirmation                                                                                            |
| Confirmed                      | Stock is reserved and fulfilment can begin                                                                                      |
| In fulfilment                  | One or more deliveries are underway or some quantity remains open                                                               |
| Completed                      | All ordered quantities have been delivered                                                                                      |
| Closed with partial fulfilment | Some quantities were delivered and staff closed the remaining quantity with a reason                                            |
| Cancelled                      | The order was cancelled before any units were delivered. Dispatched stock must be reconciled and released reservations recorded |

Delivery states and bill settlement flags are tracked on their own records. A completed order can contribute to a monthly bill that is still marked **Not settled**.

---

## 5. Data models

| Model          | Core fields                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Order`        | ID, order number, company ID, location ID, delivery-address snapshot, placement date, requested delivery date or window, confirmation timestamp, currency, and state |
| `OrderLine`    | Order ID, product ID, product and unit snapshots, placed quantity, bottle conversion, agreed unit price, line total                                                  |
| Linked records | Stock reservations and movements, deliveries with actual quantities, and monthly bill lines linked to accepted deliveries                                            |

**Done when:** a dated order for ten cases of 12 shows 120 bottles ordered for the placement month. A partial delivery of eight cases adds only those eight cases to the applicable delivery month’s bill. Closing the remainder preserves the order record and linked stock and billing history.

## API binding

The Orders screens load the authenticated workspace. The API validates the company and office, checks the available stock under a transaction lock, saves line snapshots and stores the command audit entry. Retrying the same confirmation key returns the original record. See the [API overview](11-api-overview.md).
