# 01: API Reference

JSON requests use `Content-Type: application/json`. All endpoints except `/health` require the server-to-server `X-DrinkPure-Key` header. Protected endpoints also require `Authorization: Bearer <Supabase access token>`. Responses are private and non-cacheable.

| Method and path | Body or query | Result |
| --- | --- | --- |
| `GET /health` | None | API and schema readiness |
| `POST /v1/auth/sign-in` | `email`, `password` | Supabase session for an active staff user |
| `POST /v1/auth/refresh` | `token` (refresh token) | Rotated session |
| `GET /v1/auth/me` | Bearer token | Staff email |
| `POST /v1/auth/sign-out` | Bearer token | Supabase revocation |
| `GET /v1/admin/dashboard` | Optional `company` | Dashboard report |
| `GET /v1/admin/companies` | None | Directory report |
| `GET /v1/admin/company-profile` | Required `company` | Company profile or 404 |
| `GET /v1/admin/workspace` | None | All related operational records and read projections |
| `POST /v1/admin/commands` | `key` (UUID), `command` | Committed record ID or business validation message |
| `POST /v1/quotes` | `id` (UUID), `quote`, `source` | Persisted quote ID |

The discriminated [command schema](../src/domain/admin-command.ts) defines company, contact, office, order, delivery, stock, settlement, and payment payloads. Reusing a command key with the same payload and staff identity returns the first result. Business rule rejections return `{ "ok": false, "message": "…" }`. Malformed requests receive 400, missing or invalid access receives 401, and temporary provider or database failures receive 503. The quote endpoint returns 429 when its hourly source limit is reached and 409 when the same quote ID carries a different payload.
