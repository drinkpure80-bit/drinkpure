# DrinkPure API

Install with `npm ci` on Node 22. Fill in the values from [the environment template](.env.example), apply the [Supabase migration](db/migrations/202612070001_drinkpure.sql), then run `npm run dev`. The default port is 8081. `npm test` uses disposable embedded Postgres and can run without hosted credentials.

See the [API reference](doc/01-api-reference.md), [database schema](doc/02-database-schema.md), and [integration runbook](doc/03-integration-runbook.md).
