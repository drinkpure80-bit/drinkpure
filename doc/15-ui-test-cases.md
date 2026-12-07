# 15: UI Test Cases

These cases cover the public website and staff portal in [drinkpure-ui](../drinkpure-ui). **Automated** means an existing test checks the stated behavior. **Manual** means a browser check to run for a release. **Hosted** requires the deployed services. HTTP smoke tests check server-rendered responses. Use a browser for interaction, layout, and accessibility checks.

## Setup

- Install both services. Run `npm --prefix drinkpure-ui test` for UI unit tests and `npm --prefix drinkpure-api run test:ui` for the [34-path HTTP smoke test](../drinkpure-api/test/ui-smoke.ts).
- For workflow checks, use an active test staff account, two companies with separate delivery offices, an active driver, and stock for at least 10 cases of 1 L bottles. Keep a previous-month bill and an account without one.
- Use synthetic contact details and an isolated database. For hosted checks, use the deployment's test inbox.

## Public routes and content

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| UI-01 | Open `/`, `/about`, `/plans`, `/compare`, `/privacy`, and `/terms` directly. | Each returns 200 with a page heading. The home route resolves to its registered page. | Automated |
| UI-02 | Open `/products` and each detail route for `20l-jar`, `1l-bottle`, `500ml-bottle`, and `glass-bottle`. | All five URLs return 200 with a heading. | Automated |
| UI-03 | Open an unknown page and an unknown product slug. | Both URLs return 404. | Automated |
| UI-04 | Use the desktop and mobile navigation, product cards, and footer links. Go back and forward after opening a product detail. | The selected pages open, the mobile menu closes after navigation, and back/forward returns to the expected URL. | Manual |
| UI-05 | Inspect the home purification and client sections. Toggle the ticker's pause control. | Seven stages are numbered 1 through 7 and have unique titles, chips, and icons. Supporting office benefits are unique. Assistive technology receives one complete client list. The ticker switches between paused and playing. | Automated |
| UI-06 | Hover the client ticker, use its pause control by keyboard, and enable reduced motion. | Hover pauses the animation. Focus remains visible and company names remain readable with reduced motion. | Manual |
| UI-07 | Run the savings calculator with blank fields, valid monthly and annual figures, a rate below DrinkPure's, and invalid inputs such as zero jars or 35 workdays. | Blank inputs produce the empty state. Ten jars at ₹85 versus ₹60 over 26 days show ₹6,500 monthly savings. Five jars at ₹80 versus ₹60 over 22 days show ₹26,400 yearly savings. The lower-rate example shows zero savings. Invalid fields get validation errors. | Automated |

## Quotes and authentication

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| UI-08 | Load `/contact?plan=pro&product=1l-bottle`. | The route returns 200 with a heading. | Automated |
| UI-09 | Follow quote links from a plan and a product. Open the contact route again with unsupported parameters. | Supported plan and product values prefill the form. Unsupported values are ignored. | Manual |
| UI-10 | Submit the quote form with a missing name, malformed email, zero employees, or no product selected. | The affected field gets an error and the form stays available for correction. | Manual |
| UI-11 | Submit a valid test quote, then repeat with the API unavailable. | A saved submission shows confirmation. An unavailable API shows an error and preserves form values for retry. | Manual |
| UI-12 | Open `/admin/sign-in` as a guest, then open `/admin/orders`. Submit valid test credentials and use sign-out. | Sign-in renders, the guest order request redirects, successful sign-in goes to `/admin` with an HTTP-only session cookie, and sign-out redirects to sign-in. | Automated |
| UI-13 | Try an invalid password or inactive staff account. On the deployed site, expire a session and revisit a protected URL. | Invalid credentials keep the user on sign-in with an error. Expired sessions refresh where possible, otherwise the user is redirected. A new admin session over HTTPS uses a Secure cookie. | Manual / Hosted |

## Admin routes and workflows

All paths below are covered for authenticated HTTP rendering. The smoke test checks for a 200 response, a heading, and the absence of its known server error messages. The company profile additionally checks for the expected fixture name. An unknown company returns 404.

| Area | Automated paths |
| --- | --- |
| Dashboard | `/admin` |
| Companies | `/admin/companies`, `/admin/companies/new`, `/admin/companies/{companyId}`, and that profile's `/edit`, `/contacts`, and `/locations` |
| Stock | `/admin/stock`, `/admin/stock/adjust`, `/admin/stock/movements` |
| Orders | `/admin/orders`, `/admin/orders/new`, `/admin/orders/{orderId}` |
| Live deliveries | `/admin/deliveries`, `/admin/deliveries/new`, `/admin/deliveries/{deliveryId}`, and that stop's `/reconcile` |
| Billing | `/admin/billing`, `/admin/billing/payments`, `/admin/billing/bills/{billId}`, and that bill's `/payment` |

| ID | Setup and action | Expected result | Coverage |
| --- | --- | --- | --- |
| UI-14 | Change the dashboard company filter and open its volume, stock, billing, and delivery drill-downs. Refresh with the API unavailable. | Drill-downs carry the relevant filter. Failed refresh keeps the last snapshot visible and indicates it could not refresh. | Manual |
| UI-15 | Search and filter the directory by city, account state, and settlement. Change page, open a profile, and return. | Results match the applied filters. The profile opens for the selected company and the directory link restores its filter context. | Manual |
| UI-16 | Create and edit a company, add a contact and office, then archive and restore those records. Reload the pages after saving. | Saved fields persist. Archived companies and offices stay visible in history and are excluded from choices for new orders. The current default contact cannot be archived without a replacement. | Manual |
| UI-17 | Record a receipt, physical count, damage, sellable return, and empty 20 L jar return. Open the movement log filtered by product and date. | Inventory and movement history reflect the accepted entries. Empty jars stay separate from sellable filled stock. Invalid adjustments display an error. | Manual |
| UI-18 | Create a draft, edit it, and confirm an order using a valid office. Try to confirm another order beyond available stock. | Drafts do not reserve stock. Confirmation reserves inventory and links to the order details. Overselling shows a readable error and leaves the draft available. | Manual |
| UI-19 | Prepare a stop for part of an order. Reschedule a scheduled stop, then dispatch it and record accepted quantities. Try a second completion. | The details and timeline show the status changes. A second completion is unavailable or rejected. The dispatch board shows the committed state on refresh or polling. | Manual |
| UI-20 | Cancel a scheduled stop. On another stop, record failure after dispatch and reconcile returned and damaged units. | Cancellation frees the planned quantity for scheduling. A failed or partial stop exposes its reconciliation action while quantities remain unresolved. Only sellable returns increase on-hand stock. | Manual |
| UI-21 | Confirm ten cases of 12 bottles and accept only eight at ₹288 per case. Inspect the company profile, dashboard, and bill detail. | Ordered volume increases by 120 bottles. The bill increases by ₹2,304 and shows the linked order and delivery. | Manual |
| UI-22 | Save a partial payment, reload the bill, and try to reuse the reference. Flag last month's bill settled and then not settled. | The first payment persists, the duplicate is rejected, and changing the flag leaves the payment and balance intact. An account without last month's bill shows the missing-bill state. | Manual |
| UI-23 | Review the public and admin areas at 320 px, 390 px, and a desktop width. Navigate by keyboard through tables and forms. | Main content fits the viewport, wide tables can scroll, focus is visible, fields have labels, and statuses remain understandable from text. | Manual |

Related cases [API](16-api-test-cases.md) · [Database](17-database-test-cases.md)
