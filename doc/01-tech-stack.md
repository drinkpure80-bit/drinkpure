# 01: Tech Stack

| Layer | Implementation |
| --- | --- |
| Public site and admin UI | React, TypeScript, Tailwind CSS, and TanStack Start file routes in `drinkpure-ui` |
| UI hosting | Vercel with Nitro for server-rendered pages and protected form actions |
| Backend | Node 22 HTTP API in `drinkpure-api`, hosted on Render |
| Authentication | Supabase Auth, with an active staff record required for admin access |
| Database | Supabase Postgres with a private application schema |
| Email | Resend API for quote notifications and optional Resend SMTP for Supabase Auth |
| Validation | Shared Zod contracts and server-side business rules |
| Testing | Vitest and embedded Postgres integration tests |

The UI keeps its site configuration in `drinkpure-ui/src/config/site.ts`, marketing content in `drinkpure-ui/src/data`, and design tokens in `drinkpure-ui/src/styles.css`. The Admin portal reads operational records through the API. Shared domain contracts are in `drinkpure-api/src/domain`.

For local commands and provider setup, follow the [environment and deployment guide](13-environment-and-deployment.md). See the [API overview](11-api-overview.md) and [database overview](12-database-overview.md) for the service boundaries.
