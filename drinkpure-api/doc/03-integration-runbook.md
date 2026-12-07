# 03: Integration Runbook

## 1. Local checks

1. Apply the SQL migration to a Supabase project intended for development and provision your test staff and driver.
2. Fill both service env files. Run `npm ci` in the API folder, then `npm run dev`. Confirm `GET http://127.0.0.1:8081/health` returns `{"ok":true}`.
3. Install UI dependencies with `bun install --frozen-lockfile` and run `npm run dev` in the UI folder. Open `http://127.0.0.1:8080`.
4. Sign in, create a company and office, receive stock, confirm an order, dispatch and partially deliver it. Verify that stock, the company profile, and the bill agree.
5. Record a payment and reload the bill. Check that the recorded balance changes and the settlement flag remains independent.
6. Submit a quote using development contact data. Check the saved quote and its notification job. Enable Resend only when you have a verified development sender and inbox.

## 2. Repeatable checks

Run `npm test` and `npm run typecheck` in the API. These tests apply the real SQL migration to disposable embedded Postgres and use controlled Auth and email responses. Run `npm run test:ui` in the API after installing both services to boot temporary local servers and check all 34 routes against the HTTP API. Run `npm test`, `npx tsc --noEmit`, and `npm run build` in the UI.

## 3. Hosted acceptance

After configuring Supabase, Render, Vercel, and Resend, repeat the flow on the deployed URLs. Validate the encrypted cookie over HTTPS, hosted database connectivity and stock persistence across API restarts, and one real notification to the configured inbox. Hosted checks require provider credentials and the verified sending domain.
