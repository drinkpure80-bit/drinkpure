# 13: Environment and Deployment

## 1. Supabase

1. Create or choose the Supabase project. Apply [the migration](../drinkpure-api/db/migrations/202612070001_drinkpure.sql) against that project once through SQL Editor or the project's migration workflow.
2. Create the admin user in Supabase Auth. Add that account's user ID to `drinkpure.staff`. Disable public signups if this project serves staff accounts only.
3. Give Render an application database login with access to the private schema. Use a TLS-verified direct or session pooler connection. Supply the CA from Supabase if your connection requires it. [Supabase connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres)
4. Add at least one active delivery assignee through the driver roster before scheduling a stop. See [schema setup](../drinkpure-api/doc/02-database-schema.md).

## 2. Render API

Set the service root to `drinkpure-api`, the build command to `npm ci --omit=dev`, the start command to `npm start`, and the health check to `/health`. The [Render blueprint](../render.yaml) describes the same setup. Set the variables from the [API environment template](../drinkpure-api/.env.example). Render supplies `PORT`. [Render monorepo support](https://render.com/docs/monorepo-support)

## 3. Vercel UI

Set the Vercel root to `drinkpure-ui` and enable **Include source files outside of the Root Directory** so the build can read the shared domain contracts. Use Node 22. The install command reads the UI's Bun lock and the API's npm lock. Set the variables from the [UI environment template](../drinkpure-ui/.env.example) and point the API origin at the Render HTTPS address. Use the TanStack Start preset and leave the output directory on the framework default. The checked-in `drinkpure-ui/vercel.json` installs UI development dependencies, including Vite, and runs `npm run build`. If the log says `vite: command not found`, verify the project root and clear any dashboard Install Command override that skips dependency installation or installs production dependencies only. [TanStack Start deployment guide](https://vercel.com/kb/guide/deploy-a-tanstack-start-app-to-vercel)

## 4. Local development and secrets

Copy the examples to `drinkpure-ui/.env.local` and `drinkpure-api/.env` if those files do not exist. Generate two independent random secrets with `openssl rand -hex 32`. Share the internal API key between the services and place the other secret in the UI session variable. Keep actual values in ignored files or the providers' environment settings. Start the API and UI separately. The [integration runbook](../drinkpure-api/doc/03-integration-runbook.md) lists the checks to run before and after deployment.
