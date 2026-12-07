# DrinkPure

DrinkPure serves corporate water customers. The public site presents the product range and accepts quote requests. The staff portal manages companies, stock, orders, deliveries, bills, and payments.

## Repository

| Location | Contents |
| --- | --- |
| [drinkpure-ui](drinkpure-ui) | Public site, admin screens, TanStack Start routes, and server-side API client |
| [drinkpure-api](drinkpure-api) | HTTP API, shared types and business rules, Postgres migrations, email worker, and integration tests |
| [doc](doc) | Numbered architecture, design, and module guides |
| [render.yaml](render.yaml) | Render service configuration |

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React, TypeScript, Tailwind CSS, and TanStack Start with file-based routing |
| UI hosting | Vercel with Nitro for server-rendered pages and server functions |
| API | Node.js 22, TypeScript, Zod validation, and the `pg` Postgres driver, hosted on Render |
| Auth and data | Supabase Auth and Supabase Postgres |
| Email | Resend for internal quote notifications, with optional Resend SMTP for Supabase Auth emails |
| Tooling | Bun lockfile for the UI, npm lockfile for the API, Vitest, and embedded Postgres for integration tests |

The browser sends requests to the UI server. The UI server calls Render, which validates the Supabase session and checks the user's active staff record before returning admin data. The API writes to a private Postgres schema. Quote submissions are stored with a notification job that Render sends through Resend when email is configured.

## Admin modules

| Module | Main workflow |
| --- | --- |
| [Dashboard](doc/05-admin-dashboard.md) | Review order volume, billing, low stock, and delivery exceptions. Open the records behind each metric. |
| [Companies](doc/06-admin-companies.md) | Manage company profiles, contacts, and delivery offices. Review each company's order and billing history. |
| [Stock](doc/07-admin-stock.md) | Track on-hand, reserved, available, and in-transit quantities. Record receipts, adjustments, and returns. |
| [Orders](doc/08-admin-orders.md) | Save drafts, confirm orders against available stock, and prepare deliveries. |
| [Live deliveries](doc/09-admin-live-delivery-status.md) | Assign and dispatch stops. Record accepted, returned, and damaged quantities. |
| [Bills and payments](doc/10-admin-billing-and-payments.md) | Trace bill lines to accepted deliveries, record payments, and manage last month's settlement flag. |

Order volume uses the placement date. Billing uses the date and quantity accepted on delivery. Staff set the previous month's settlement flag separately from recording payments.

## Run locally

Use Node.js 22, npm, and Bun. From the repository root, install both services:

```sh
npm --prefix drinkpure-api ci
(cd drinkpure-ui && bun install --frozen-lockfile)
```

1. Copy the [UI template](drinkpure-ui/.env.example) to `drinkpure-ui/.env.local` and the [API template](drinkpure-api/.env.example) to `drinkpure-api/.env` if the local files are missing.
2. Configure the API's Supabase URL, publishable Auth key, and TLS-verified database connection. Use the same `DRINKPURE_INTERNAL_API_KEY` in both services and a separate `DRINKPURE_SESSION_SECRET` in the UI. Keep actual values in ignored local files or provider environment settings.
3. Apply the [database migration](drinkpure-api/db/migrations/202612070001_drinkpure.sql) to a development Supabase project. Create a Supabase Auth user and register its UUID as active staff. Add an active delivery assignee before scheduling a stop. Follow the [database bootstrap guide](drinkpure-api/doc/02-database-schema.md).
4. Start the API and UI in separate terminals:

```sh
npm --prefix drinkpure-api run dev
npm --prefix drinkpure-ui run dev
```

Open the [public site](http://127.0.0.1:8080/), the [admin sign-in page](http://127.0.0.1:8080/admin/sign-in), or the [API health endpoint](http://127.0.0.1:8081/health). The migration starts the workspace with four catalog products and a warehouse. Enter opening stock through the Stock module. When Resend is disabled, quote submissions still save and queue a notification.

## Tests

Run these commands from the repository root:

```sh
npm --prefix drinkpure-api run typecheck
npm --prefix drinkpure-api test
npm --prefix drinkpure-api run test:ui
npm --prefix drinkpure-ui test
(cd drinkpure-ui && npm exec -- tsc --noEmit)
npm --prefix drinkpure-ui run build
```

The API tests apply the migration to disposable embedded Postgres. The UI smoke test starts temporary UI and API servers and checks 34 public and admin routes. These checks use isolated test records and controlled Auth and email responses.

## Deploy

1. **Supabase** — Apply the migration, provision staff and drivers, and configure the database login used by Render.
2. **Render** — Set the root directory to `drinkpure-api`. Build with `npm ci --omit=dev`, start with `npm start`, and use `/health` for the health check.
3. **Vercel** — Set the root directory to `drinkpure-ui` and enable access to source files outside it for the shared API contracts. Point `DRINKPURE_API_URL` at the Render HTTPS origin.
4. **Resend** — Verify the sending domain and configure the API sender and sales inbox. Configure Resend SMTP in Supabase if using Auth emails.

Local route and binding checks passed. Hosted sign-in, database connectivity, and real email delivery are pending provider configuration and verification.

For more detail, see the [API overview](doc/11-api-overview.md), [database overview](doc/12-database-overview.md), [environment and deployment guide](doc/13-environment-and-deployment.md), and [integration runbook](drinkpure-api/doc/03-integration-runbook.md).

## Account roles and email setup

DrinkPure has an administrator and staff operations portal, plus a customer account for approved company records. Use the [account roles and setup guide](doc/18-account-roles-and-user-flows.md) for first-admin provisioning, Google and email signup, and Resend configuration.
