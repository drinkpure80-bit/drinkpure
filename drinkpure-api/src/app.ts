import { registerAccount } from "./accounts-data.ts";
import { accountHandlers } from "./accounts.ts";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { activeIdentity, type AuthProvider, type AuthSession, type Identity } from "./auth.ts";
import { persistChanges, readWorkspace, type Database } from "./database.ts";
import { adminSubmission } from "./domain/admin-command.ts";
import { buildAdminCompanies } from "./domain/admin-companies-report.ts";
import { buildAdminCompanyProfile } from "./domain/admin-company-profile-report.ts";
import { buildAdminDashboard } from "./domain/admin-dashboard-report.ts";
import { refreshAdminRecords } from "./domain/admin-operations.ts";
import { applyAdminCommand, AdminActionError } from "./domain/admin-transactions.ts";
import { quoteFormSchema } from "./domain/quote.ts";

const loginSchema = z.object({ email: z.email().max(254), password: z.string().min(1).max(256) });
const quoteSchema = z.object({ id: z.uuid(), quote: quoteFormSchema, source: z.string().max(128) });
const refreshSchema = z.object({ token: z.string().min(1).max(2048) });
const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const error = (message: string, status: number) => json({ message }, status);

function validInternalKey(expected: string, supplied: string | null) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return !!supplied && timingSafeEqual(hash(expected), hash(supplied));
}

async function body(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 32_768) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let length = 0;
  const decoder = new TextDecoder();
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > 32_768) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch {
    return null;
  }
}

type Dependencies = { auth: AuthProvider; db: Database; key: string; now?: () => Date; siteUrl?: string };

export function createApp({ auth, db, key, now = () => new Date(), siteUrl = "http://127.0.0.1:8080" }: Dependencies) {
  const account = accountHandlers(db, auth, siteUrl, now);

  async function finishAuth(session: AuthSession | null, register = false) {
    if (!session) return error("Invalid or expired credentials.", 401);
    const identity = await activeIdentity(db, auth, session.access_token);
    if (!identity) {
      await auth.revoke(session.access_token);
      return error("Invalid or expired credentials.", 401);
    }
    if (register) await registerAccount(db, identity, false);
    return json(session);
  }

  async function recordCommand(request: Request, actor: Identity) {
    const parsed = adminSubmission.safeParse(await body(request));
    if (!parsed.success) return error("Check the submitted fields.", 400);
    const { key: commandId, command } = parsed.data;
    const fingerprint = createHash("sha256").update(JSON.stringify(command)).digest("hex");
    try {
      const record = await db.transaction(async (query) => {
        await query("select id from drinkpure.workspace_lock where id = 1 for update");
        const clock = now();
        const previous = await readWorkspace(query, clock);
        const prior = previous.audit.find((entry) => entry.id === commandId);
        if (prior) {
          if (prior.fingerprint !== fingerprint || prior.actorId !== actor.id)
            throw new AdminActionError("This submission key belongs to another action.");
          return prior.record;
        }
        const next = structuredClone(previous);
        const id = applyAdminCommand(next, command, commandId, actor.email);
        const entry = next.audit.at(-1);
        if (entry) Object.assign(entry, { fingerprint, actorId: actor.id });
        await persistChanges(query, previous, refreshAdminRecords(next, clock));
        return id;
      });
      return json({ ok: true, record });
    } catch (err) {
      if (err instanceof AdminActionError) return json({ ok: false, message: err.message });
      throw err;
    }
  }

  async function recordQuote(request: Request, token?: string) {
    const parsed = quoteSchema.safeParse(await body(request));
    if (!parsed.success) return error("Check your quote request and try again.", 400);
    const { id, quote, source } = parsed.data;
    const submitter = token ? await auth.user(token) : null;
    const verifiedRecipient = submitter && submitter.email.toLowerCase() === quote.workEmail.toLowerCase() ? submitter : null;
    const sourceHash = createHmac("sha256", key).update(source).digest("hex");
    const outcome = await db.transaction(async (query) => {
      await query("select id from drinkpure.workspace_lock where id = 1 for update");
      const existing = await query<{ matches: boolean }>(
        "select payload = $2::jsonb as matches from drinkpure.quotes where id = $1",
        [id, JSON.stringify(quote)],
      );
      if (existing.rows.length) return existing.rows[0]?.matches ? 200 : 409;
      const { rows } = await query<{ total: number }>(
        `
        select count(*)::int as total from drinkpure.quotes
        where source_hash = $1 and created_at >= now() - interval '1 hour'
      `,
        [sourceHash],
      );
      if ((rows[0]?.total ?? 0) >= 8) return 429;
      await query("insert into drinkpure.quotes(id, payload, source_hash) values ($1, $2, $3)", [
        id,
        JSON.stringify(quote),
        sourceHash,
      ]);
      await query("insert into drinkpure.email_outbox(quote_id) values ($1)", [id]);
      if (verifiedRecipient) {
        await query(
          `insert into drinkpure.account_email_jobs(user_id, kind, recipient, quote_id)
           select user_id, 'quote-receipt', $2, $3 from drinkpure.customer_profiles where user_id = $1`,
          [verifiedRecipient.id, verifiedRecipient.email, id],
        );
      }
      return 201;
    });
    if (outcome === 429) return error("Too many requests. Try again later.", outcome);
    if (outcome === 409) return error("This quote request ID is already in use.", outcome);
    return json({ id }, outcome);
  }

  return async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const route = `${request.method} ${url.pathname}`;
    try {
      if (route === "GET /health") {
        await db.query(
          "select id, (select count(*) from drinkpure.customer_memberships where false) from drinkpure.workspace_lock where id = 1",
        );
        return json({ ok: true });
      }
      if (!validInternalKey(key, request.headers.get("x-drinkpure-key")))
        return error("Unauthorized.", 401);
      if (route === "POST /v1/auth/sign-in") {
        const parsed = loginSchema.safeParse(await body(request));
        if (!parsed.success) return error("Invalid or expired credentials.", 401);
        return await finishAuth(await auth.password(parsed.data.email, parsed.data.password), true);
      }
      if (route === "POST /v1/auth/refresh") {
        const parsed = refreshSchema.safeParse(await body(request));
        if (!parsed.success) return error("Invalid or expired credentials.", 401);
        return await finishAuth(await auth.refresh(parsed.data.token));
      }
      const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
      if (route === "POST /v1/quotes") return await recordQuote(request, token);
      if (url.pathname.startsWith("/v1/account/")) return await account(request, url.pathname, token, () => body(request));
      if (!token) return error("Sign in to continue.", 401);
      if (route === "POST /v1/auth/sign-out") {
        await auth.revoke(token);
        return json({ ok: true });
      }
      const identity = await activeIdentity(db, auth, token);
      if (!identity) return error("Sign in to continue.", 401);
      if (route === "GET /v1/auth/me") return json({ actor: identity.email, role: identity.role });
      if (route === "POST /v1/admin/commands") return await recordCommand(request, identity);
      if (
        ![
          "GET /v1/admin/workspace",
          "GET /v1/admin/dashboard",
          "GET /v1/admin/companies",
          "GET /v1/admin/company-profile",
        ].includes(route)
      )
        return error("Page not found.", 404);

      const data = await readWorkspace(db.query, now());
      if (route === "GET /v1/admin/workspace")
        return json({ data, actor: identity.email, canEdit: true });
      if (route === "GET /v1/admin/dashboard") {
        return json({
          ...buildAdminDashboard(data, url.searchParams.get("company") ?? undefined),
          actor: identity.email,
          role: identity.role,
        });
      }
      if (route === "GET /v1/admin/companies")
        return json({ report: buildAdminCompanies(data), actor: identity.email, canEdit: true });
      const report = buildAdminCompanyProfile(data, url.searchParams.get("company") ?? "");
      return report
        ? json({ report, actor: identity.email, canEditSettlement: true })
        : error("Company not found.", 404);
    } catch (err) {
      console.error(
        "API request failed",
        url.pathname,
        err instanceof Error ? err.name : "unknown",
      );
      return error("The service is temporarily unavailable.", 503);
    }
  };
}
