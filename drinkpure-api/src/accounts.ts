import { z } from "zod";
import { staffRole, type AuthProvider, type AuthSession } from "./auth.ts";
import { accessWorkspace, changeAccess, customerWorkspace, registerAccount, requestCompany } from "./accounts-data.ts";
import type { Database } from "./database.ts";
import { accessChange, accountPassword, emailAddress } from "./domain/accounts.ts";

const passwordInput = z.object({ email: emailAddress, password: z.string().min(1).max(256) });
const credential = z.string().min(1).max(2048);
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
const fail = (status: number, message: string) => json({ message }, status);
const invalid = () => fail(401, "Sign in again to continue.");

export function accountHandlers(db: Database, auth: AuthProvider, siteUrl: string, now: () => Date) {
  async function signedIn(session: AuthSession | null | undefined, createProfile: boolean) {
    if (!session) return invalid();
    const identity = await auth.user(session.access_token);
    if (!identity) return invalid();
    const role = await staffRole(db, identity.id) ?? "customer";
    if (createProfile) await registerAccount(db, identity, role === "customer");
    return json({ ...session, role });
  }

  return async function account(request: Request, path: string, token: string | undefined, readBody: () => Promise<unknown>) {
    const route = `${request.method} ${path}`;
    switch (route) {
      case "POST /v1/account/sign-in": {
        const input = passwordInput.safeParse(await readBody());
        return input.success ? signedIn(await auth.password(input.data.email, input.data.password), true) : invalid();
      }
      case "POST /v1/account/refresh": {
        const input = z.object({ token: credential }).safeParse(await readBody());
        return input.success ? signedIn(await auth.refresh(input.data.token), false) : invalid();
      }
      case "POST /v1/account/sign-up": {
        const input = passwordInput.extend({ password: accountPassword }).safeParse(await readBody());
        if (!input.success) return fail(400, "Enter a valid email and a password of at least 12 characters.");
        if (!auth.signup) return fail(503, "Customer signup is unavailable.");
        await auth.signup(input.data.email, input.data.password);
        return json({ ok: true }, 202);
      }
      case "POST /v1/account/recover": {
        const input = z.object({ email: emailAddress }).safeParse(await readBody());
        if (!input.success) return fail(400, "Enter a valid email address.");
        if (!auth.recover) return fail(503, "Password recovery is unavailable.");
        await auth.recover(input.data.email);
        return json({ ok: true }, 202);
      }
      case "POST /v1/account/google": {
        const input = z.object({ challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).safeParse(await readBody());
        if (!input.success) return fail(400, "Invalid sign-in request.");
        if (!auth.startGoogle) return fail(503, "Google sign-in is unavailable.");
        return json({ url: auth.startGoogle(input.data.challenge, new URL("/account/callback", siteUrl).href) });
      }
      case "POST /v1/account/exchange": {
        const input = z.object({ code: credential, verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/) }).safeParse(await readBody());
        return input.success ? signedIn(await auth.exchange?.(input.data.code, input.data.verifier), true) : invalid();
      }
      case "POST /v1/account/verify": {
        const input = z.object({ hash: credential, type: z.enum(["email", "recovery"]) }).safeParse(await readBody());
        if (!input.success) return invalid();
        const session = await auth.verify?.(input.data.hash, input.data.type);
        if (input.data.type === "recovery") {
          return session && await auth.user(session.access_token) ? json({ access_token: session.access_token }) : invalid();
        }
        return signedIn(session, true);
      }
      default: break;
    }

    if (!token) return invalid();
    const identity = await auth.user(token);
    if (!identity) return invalid();
    const role = await staffRole(db, identity.id) ?? "customer";

    if (route === "GET /v1/account/me") return json({ email: identity.email, role });
    if (route === "POST /v1/account/sign-out") {
      await auth.revoke(token);
      return json({ ok: true });
    }
    if (route === "POST /v1/account/reset") {
      const input = z.object({ password: accountPassword }).safeParse(await readBody());
      if (!input.success) return fail(400, "Use a password of at least 12 characters and at most 72 bytes.");
      if (!await auth.updatePassword?.(token, input.data.password)) return fail(400, "Choose a different password or request a new link.");
      await auth.revoke(token);
      return json({ ok: true });
    }
    if (path === "/v1/account/access") {
      if (role !== "admin") return fail(403, "Only an administrator can manage access.");
      if (request.method === "GET") return json({ ...(await accessWorkspace(db)), actor: identity.email });
      if (request.method === "POST") {
        const input = accessChange.safeParse(await readBody());
        if (!input.success) return fail(400, "Choose a valid account and access change.");
        const changed = await changeAccess(db, identity, input.data);
        return changed ? json({ ok: true }) : fail(409, "Access could not be changed for this account.");
      }
    }
    if (route === "GET /v1/account/workspace" || route === "POST /v1/account/company-request") {
      if (role !== "customer") return fail(403, "Use the staff portal for this account.");
      if (request.method === "GET") return json(await customerWorkspace(db, identity, now()));
      const input = z.object({ name: z.string().trim().min(2).max(150) }).safeParse(await readBody());
      if (!input.success) return fail(400, "Enter a company name between 2 and 150 characters.");
      await requestCompany(db, identity, input.data.name);
      return json({ ok: true });
    }
    return fail(404, "Page not found.");
  };
}
