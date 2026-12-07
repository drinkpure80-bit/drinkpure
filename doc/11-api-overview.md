# 11: API Overview

## 1. Connection between services

```mermaid
flowchart LR
  Browser -->|Same-origin pages and form actions| Vercel[DrinkPure UI on Vercel]
  Vercel -->|Private API key and user access token| Render[DrinkPure API on Render]
  Render -->|Password, refresh, and user validation| Auth[Supabase Auth]
  Render -->|Transactions and reporting queries| DB[Supabase Postgres]
  Render -->|Queued quote notification| Resend
  Auth -->|Auth email via SMTP when configured| Resend
```

The browser submits to TanStack Start. The Vercel server forwards requests to Render, and keeps the shared API key and Supabase tokens server-side. The login session is stored in an encrypted, HTTP-only cookie. Render validates the Supabase token and checks the user's active staff record before serving any admin data. The shared API key identifies the UI service. It does not grant admin access by itself.

## 2. Modules

| Module | Reads | Writes |
| --- | --- | --- |
| Dashboard | Company-filtered monthly reporting and attention lists | None |
| Companies | Directory, profile, contacts, and offices | Create, edit, and archive accounts, contacts, and offices |
| Stock | Availability, reservations, movement history | Receipts, counts, returns, damage, and empty-jar records |
| Orders | Drafts, confirmed orders, line snapshots, and fulfilment | Save drafts, confirm, close an eligible remainder |
| Deliveries | Dispatch board, quantities, event timeline | Schedule, reassign, dispatch, deliver, fail, cancel, and reconcile |
| Billing | Monthly bills, accepted lines, payments, settlement history | Record payments and set the previous month's settlement flag |
| Public quote | Submission status | Record the request and enqueue an internal Resend notification |

The dashboard, directory, and profile use dedicated read endpoints. Other admin views load the authenticated workspace and apply their existing filters. Mutations use a typed command endpoint. An idempotency key accompanies each form submission so a retry can return the original result.

## 3. Deployment and contracts

Vercel deploys `drinkpure-ui` and Render deploys `drinkpure-api`. Neither requires browser access to Supabase Postgres or Resend. See the [API reference](../drinkpure-api/doc/01-api-reference.md) for endpoint contracts and the [deployment guide](13-environment-and-deployment.md) for setup.
