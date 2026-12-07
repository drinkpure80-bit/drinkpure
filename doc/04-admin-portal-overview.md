# 04: Admin Portal Overview

> DrinkPure internal admin portal, Phase 1. This file describes the Phase 1 workflow and service binding.
> Related public site specification: [03-pages-design-modules.md](03-pages-design-modules.md).

---

## 1. Project context

The portal gives DrinkPure staff one place to manage corporate accounts, warehouse stock, orders, deliveries, and billing. A company may have multiple offices. Each order belongs to a company and names the office receiving it. Operations and billing staff should be able to open the same records from the dashboard, a company profile, or a module list.

The admin portal uses the Render API and Supabase Postgres. The migration installs the four products and a warehouse. Companies, office locations, inventory, orders, deliveries, and bills are created through connected admin workflows. The public catalog keeps its own presentation content and the quote form saves requests through the same API.

---

## 2. Pages and module files

| Sidebar page     | Proposed route      | Main job                                                   | Design file                                                          |
| ---------------- | ------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| Dashboard        | `/admin`            | Find work that needs attention today                       | [05-admin-dashboard.md](05-admin-dashboard.md)                       |
| Companies        | `/admin/companies`  | Manage accounts, contacts, and delivery locations          | [06-admin-companies.md](06-admin-companies.md)                       |
| Stock            | `/admin/stock`      | Track quantities and explain changes in stock              | [07-admin-stock.md](07-admin-stock.md)                               |
| Orders           | `/admin/orders`     | Create and fulfil one-time orders                          | [08-admin-orders.md](08-admin-orders.md)                             |
| Live deliveries  | `/admin/deliveries` | Dispatch orders and see status updates                     | [09-admin-live-delivery-status.md](09-admin-live-delivery-status.md) |
| Bills & payments | `/admin/billing`    | Review monthly bills, flag settlement, and record payments | [10-admin-billing-and-payments.md](10-admin-billing-and-payments.md) |

Staff sign in through a separate `/admin/sign-in` screen. Detail routes use stable record IDs. Numbered references such as an order number or bill reference are for staff to read and search. The proposed routes extend the project's existing TanStack Start file-based routing.

---

## 3. How the modules connect

1. An operator selects a **company** and delivery office when creating an **order**.
2. Confirming the order checks **stock** and reserves its quantities.
3. Operations creates a **delivery** from the order. Dispatch moves its quantities from warehouse stock into transit.
4. Staff record the quantities actually delivered and reconcile any remainder. A timestamped event updates the delivery detail, live board, and dashboard.
5. Verified quantities accepted on delivery contribute to that company’s **monthly bill**, using the agreed price on the order. The bill links to its order and delivery lines.
6. The company profile shows **bottles ordered this month**, **bill as of today**, and **last month’s bill status**. Authorized staff can flag the previous bill **Settled** or **Not settled** and record payments separately.

| Relationship                               | Phase 1 design                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Company to contacts, locations, and orders | One company can have many of each                                                             |
| Order to order lines and deliveries        | One order can contain multiple products and ship across multiple stops                        |
| Order line to stock                        | Reservations and movements reference the order line, product, and storage location            |
| Delivery to events                         | Each delivery keeps an ordered history of status and quantity changes                         |
| Company and month to bill                  | One monthly bill can reference several billable delivery lines. Each line contributes once    |
| Monthly bill to payments                   | Several payments can be applied to one monthly bill. A payment applies to one bill in Phase 1 |

---

## 4. Shared shell and permissions

The shell contains a persistent sidebar, a header with the signed-in staff member, breadcrumbs on detail pages, and a compact navigation menu on mobile. Dashboard links open lists with their filters applied so staff can see which records make up a count.

| Proposed role | Typical access                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------- |
| Administrator | All Phase 1 modules, staff access, and audit history                                                           |
| Operations    | Company and location records, stock, orders, and delivery actions. Can see billing status relevant to an order |
| Billing       | Company billing details, fulfilled delivery records, monthly bills, and payments                               |

The current deployment supports one access level for enabled staff. If additional roles are introduced, the permission matrix must specify who can confirm or cancel orders, correct stock, issue bills, and reverse payments. Protected pages and actions require server-side checks. Record sensitive actions with the staff member, timestamp, affected record, and reason where appropriate.

---

## 5. Shared monthly rules and record source

| Company metric             | Calculation                                                                                                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bottles ordered this month | Total bottle quantities on orders placed from the start of the current business month through today. Use the placement date, even when the requested delivery is later. Convert cases or crates using each product’s bottle count per pack. Drafts and 20L jars are kept out of the bottle total |
| Bill as of today           | Sum of verified quantities accepted on delivery in the current month through today, priced at the agreed order rates in their selling units. Show payments and remaining balance separately                                                                                                      |
| Last bill status           | Show the previous calendar month’s bill, with the stored **Settled** or **Not settled** flag and a control for authorized staff to change it. Show an empty state if the previous month has no bill                                                                                              |

### Record source

- The authenticated workspace is backed by Postgres. The same relationships drive the module lists, their detail pages, the company profile, and reporting.
- The API applies validation, business rules, and audit events before committing a change in one transaction. See the [API overview](11-api-overview.md) and [database overview](12-database-overview.md).
- Sample operational records are restricted to automated tests. Production starts with an empty workspace and the real catalog SKUs.

---

## 6. Shared states and boundaries

- Use readable labels for loading, empty, error, and permission states. Status labels should work without relying on color.
- Preserve record links and list filters when staff return from a detail page.
- Use the configured business timezone for daily dashboard counts and delivery windows. Store event timestamps so they can be displayed consistently.
- Keep product prices, order history, and billed amounts traceable. Later edits to a company address or product price should leave earlier transaction snapshots intact.
- Phase 1 uses staff-entered delivery updates. GPS, a standalone driver app, recurring delivery automation, procurement, tax integrations, and the public quote inbox can be considered separately.

---

## 7. End-to-end completion check

In a test workspace, an authorized staff member opens a company with ten cases of 12 bottles ordered this month and eight delivered. The profile shows **120 bottles ordered** and a bill as of today for **eight cases** at the agreed case rate. The remaining two cases leave the bill unchanged until accepted on delivery. Staff can view last month’s bill and change its settlement flag in either direction. Orders, Dashboard, and Billing show the same information and link to the underlying records.
