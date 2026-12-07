# 06: Admin Companies

> DrinkPure admin portal, Phase 1. Proposed routes: `/admin/companies`, `/admin/companies/new`, and `/admin/companies/:companyId`.
> Related files: [04-admin-portal-overview.md](04-admin-portal-overview.md), [08-admin-orders.md](08-admin-orders.md), [10-admin-billing-and-payments.md](10-admin-billing-and-payments.md).

---

## 1. Purpose

A company record represents a corporate customer. It ties together who places orders, where water is delivered, and who receives the monthly bill. A company can have several delivery offices and contacts while sharing one billing account.

---

## 2. Pages and controls

| View                  | Includes                                                                                                 | Staff actions                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Company directory     | Company name, primary contact, city, number of offices, and account status                               | Search by name or contact, filter by status or city, and add a company                                       |
| Company overview      | Company details, contact, **bottles ordered this month**, **bill as of today**, and **last bill status** | Open monthly orders or bill detail, edit the company, or create an order with the company selected           |
| Office locations      | Delivery addresses, office contacts, entry instructions, and active status                               | Add, edit, or archive a location                                                                             |
| Contacts              | Operations and billing contacts with email and phone                                                     | Add contacts and set a default contact                                                                       |
| Orders and deliveries | Recent company orders, associated stops, and open quantities                                             | Open filtered lists or individual records                                                                    |
| Billing               | Current monthly bill, previous month’s bill, settlement flag, payments, and outstanding balance          | Authorized staff can mark last month’s bill **Settled** or **Not settled**, open a bill, or record a payment |

---

## 3. Data models

| Model             | Core fields                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| `Company`         | ID, display name, billing name and address, billing contact, account status, timestamps        |
| `CompanyContact`  | ID, company ID, name, role or department, phone, email, default-contact flag                   |
| `CompanyLocation` | ID, company ID, office name, delivery address, contact, access instructions, and active status |

The company directory and its linked records come from the authenticated Postgres-backed API. Join orders, deliveries, monthly bills, and payments by stable company ID across all of its offices. Preserve the delivery address on the order and the billing snapshot on the bill.

---

## 4. How it works

1. Staff create the company with its primary contact and billing details.
2. Staff add one or more delivery offices. An office contact and delivery instructions can differ from the company’s billing contact.
3. **New order** opens the Orders module with this company selected. Staff choose an active delivery office and review its address before confirmation.
4. The overview counts bottles from orders placed this month through today. Convert bottle cases and crates using the product’s pack size. Keep jars separate. The count stays tied to placement date regardless of requested delivery date.
5. The current bill adds verified quantities delivered in the current month through today at the agreed order rate. Show the billed total and balance as separate fields.
6. The Billing tab shows the previous calendar month’s bill and its **Settled** or **Not settled** flag. Authorized users can change it in either direction. The flag is tied to the bill, and is separate from individual payment records. If no bill exists for the previous month, show an empty state.
7. Archive a company or office that is no longer used. Historical orders, deliveries, and bills stay linked and readable. Existing open work should remain visible for completion.

Example: a company’s Bengaluru headquarters and regional office can have different delivery contacts and schedules. Both offices contribute to one monthly bill for Finance.

---

## 5. Completion checks

- A company can have two active offices and distinct delivery and billing contacts.
- Only locations belonging to the selected company appear when creating an order.
- Updating an office address affects future orders while previous orders retain the delivery address captured when they were confirmed.
- The overview sums orders across offices without counting the same order twice. An order for delivery next month counts this month if it was placed this month.
- A partial delivery changes the bill as of today only by the delivered amount, while the ordered bottle count stays the same.
- The last bill status can be changed in either direction, and the new value is shown in Billing and on the Dashboard.

## API binding

The directory and profile use dedicated read endpoints. Contacts, offices, and account changes go through the command endpoint and commit to the related Postgres rows. Archived accounts and offices stay linked to existing orders. See the [API overview](11-api-overview.md).
