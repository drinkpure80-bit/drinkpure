# DrinkPure UI

This directory contains the TanStack Start application. Install with `bun install --frozen-lockfile`; run `bun run dev` or `npm run dev`. The development server defaults to port 8080.

Set server-only values using [.env.example](.env.example) and start the API separately. Public informational pages can render without the API, while quotes and the admin portal need a running API and initialized database. The project uses shared TypeScript contracts under `../drinkpure-api/src/domain`.

On Vercel, set the root directory to `drinkpure-ui` and include source files outside the root directory. See the [deployment guide](../doc/13-environment-and-deployment.md).
