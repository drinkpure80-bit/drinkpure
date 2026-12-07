# 10: Admin Billing and Payments

> DrinkPure admin portal, Phase 1. Proposed routes: `/admin/billing` and `/admin/billing/bills/:billId`.
> Related files: [04-admin-portal-overview.md](04-admin-portal-overview.md), [05-admin-dashboard.md](05-admin-dashboard.md), [06-admin-companies.md](06-admin-companies.md), [08-admin-orders.md](08-admin-orders.md), [09-admin-live-delivery-status.md](09-admin-live-delivery-status.md).

---

## 1. Purpose

Billing shows what each company has been billed this month as of today, the balance after recorded payments, and whether last month’s bill was settled. The portal uses shared Postgres records through the API for orders, delivery outcomes, bills, settlement flags, and payments.

---

## 2. Pages and controls

| View                     | Includes                                                                                 | Staff actions                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Monthly bills list       | Company, billing month, billed amount, payment balance, and settlement flag              | Search by company or bill number and filter by month or settlement status     |
| Current bill as of today | Verified line items for this month, billed amount, recorded payments, and balance        | Open related order and delivery records, inspect which quantities contributed |
| Previous month’s bill    | Bill reference, month, total, payments, balance, and **Settled** or **Not settled** flag | Authorized staff can **Mark as settled** or **Mark as not settled**           |
| Payments view            | Payment reference, company, bill, date, method, and amount                               | Search references, filter by date or company, open the related bill           |
| Record payment           | Bill reference, current balance, payment amount, date, method, and external reference    | Apply a full or partial payment                                               |

If the company has no previous-month bill, show **No bill for last month** and omit the settlement control. If there are no billable deliveries this month, show zero billed as of today.

---

## 3. Current bill as of today

1. Identify the company and the reporting window from the start of the current calendar month through the as-of time in the business timezone.
2. Read the quantities accepted on verified deliveries in that window. Use the actual acceptance date, even when the order was placed in a different month.
3. Group the eligible delivery lines into the company-month bill. Each line contributes once and links to its order and delivery.
4. Multiply the accepted quantity in its selling unit by the agreed order price in the same unit. If the order price is per case, use delivered cases. Display amounts in the recorded currency.
5. Show the billed amount and the balance after recorded payments as separate values. The bill grows as additional deliveries are verified.

Example: a company orders ten cases of 12 bottles and accepts eight cases today. The Company profile shows **120 bottles ordered**. The current bill includes **eight cases**, at the agreed case price. If another case is accepted next month, it contributes to next month’s bill.

Draft, scheduled, failed, and unaccepted quantities stay outside the bill. A correction to a verified delivery must trace back to the original record. Preserve a finalized bill’s history and send changes to it through a billing correction workflow.

---

## 4. Last bill settlement flag

- **Last bill** is the bill for the previous calendar month, even if there has been no activity this month.
- The current flag is visible in both the Company profile and Billing. Store it on that specific bill as **Settled** or **Not settled**.
- An authorized staff member can set the flag in either direction. Record the previous flag, new flag, actor, timestamp, and optional note in the settlement history. The Dashboard uses the same flag for last-month counts and filters.
- The flag records staff confirmation. It does not create a payment, alter bill lines, or change the amount of recorded payments. If the flag and recorded balance differ, show both values clearly.
- Load flags and history from Postgres. The settlement command saves the flag and an audit entry, so all views show the same state.

---

## 5. How payments work

- Record the payment date, method, amount, and reference against the bill. One bill can have several partial payments.
- Validate the amount against the bill’s recorded balance. Repeating a submission should leave the previous payment in place without applying it twice.
- Derive the recorded balance from the billed total less valid recorded payments. Use that same balance on the Company profile and Dashboard.
- A payment is an accounting record. Staff can review and mark the previous bill settled separately. Preserve the history if a payment or flag is corrected.

---

## 6. Data models

| Model                 | Core fields                                                                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `MonthlyBill`         | ID, bill reference, company ID, billing month, currency, billing snapshot where applicable, issue and due dates, settlement flag |
| `BillLine`            | Bill ID, source delivery line and order line, actual delivery date, product, selling unit, accepted quantity, agreed unit price  |
| `BillSettlementEvent` | Bill ID, previous flag, new flag, actor, timestamp, optional note                                                                |
| `Payment`             | Bill ID, amount, currency, payment date, method, reference, staff member, recording time                                         |

Store or derive current bill totals from linked records through the shared data layer. Admin pages should not carry separate sample amounts or repeat the billing formula.

---

## 7. Completion checks

- The same company shows the same current billed amount on its profile, in Billing, and in the Dashboard’s company-filtered view.
- A last-month order delivered today appears in this month’s bill. An order placed today for next month appears in the current bottle count, with no current bill amount for that future delivery.
- A partially delivered order bills only the accepted units, without counting a delivery line twice.
- Staff can change last month’s flag from **Not settled** to **Settled** and back. The status and history update while recorded payments and balances remain traceable.
- Bills and payments stay visible after refresh and an API restart.

## API binding

The Billing screens pull Postgres-backed workspace records. On delivery acceptance the API persists the linked company-month bill, and payment and settlement commands update their separate records with actor and timestamp. The previous bill can be opened directly from the Company profile. See the [API overview](11-api-overview.md).
