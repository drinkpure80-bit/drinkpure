import { expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { persistChanges, readWorkspace } from "../src/database.ts";
import { renderAccountEmail } from "../src/email-templates.ts";
import { embeddedDatabase, testAuth, testToken } from "./embedded.ts";
import { createAdminDemoData } from "./fixtures.ts";

const now = new Date("2026-12-07T09:00:00Z");
const key = "internal-key-for-accounts-integration";
const password = "fixture-password-only";
const admin = { id: "44e9ee0b-33ca-4f60-8df4-ab24cf9e6fc7", email: "admin@example.test" };
const customer = { id: "2fb4a6ab-7739-49da-9ba3-849a8f072793", email: "customer@example.test" };
const customerSession = { access_token: "customer", refresh_token: "refresh-customer", expires_in: 3600 };

it("uses verified identities for company access and separates administrator, staff, and customer permissions", async () => {
  const embedded = await embeddedDatabase();
  try {
    const { db } = embedded;
    await db.query("insert into auth.users values ($1), ($2)", [admin.id, customer.id]);
    await db.query("insert into drinkpure.staff (user_id, role) values ($1, 'admin')", [admin.id]);
    const seed = createAdminDemoData(now);
    await db.transaction(async (query) => {
      await persistChanges(query, await readWorkspace(query, now), seed);
    });
    const staffAuth = testAuth(password);
    const recovery = "verified-recovery-link";
    let updatedPassword: string | undefined;
    const handle = createApp({
      db, key, now: () => now,
      auth: {
        ...staffAuth,
        user: async (token) => token === "admin" ? admin : token === "customer" ? customer : staffAuth.user(token),
        password: async (email, supplied) => email === customer.email && supplied === password ? customerSession : staffAuth.password(email, supplied),
        signup: async () => {},
        recover: async () => {},
        verify: async (hash, type) => (type === "email" && hash === "verified-signup" || type === "recovery" && hash === recovery) ? customerSession : null,
        updatePassword: async (token, newPassword) => {
          if (token !== customerSession.access_token) return false;
          updatedPassword = newPassword;
          return true;
        },
        startGoogle: (challenge, callback) => `https://auth.example.test/start?challenge=${challenge}&callback=${encodeURIComponent(callback)}`,
        exchange: async (code, verifier) => code === "google-code" && verifier === "a".repeat(43) ? customerSession : null,
      },
    });
    function call(path: string, token = "", payload?: object) {
      return handle(new Request(`http://api.test${path}`, {
        method: payload ? "POST" : "GET",
        headers: { "x-drinkpure-key": key, ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: payload ? JSON.stringify(payload) : undefined,
      }));
    }

    expect((await call("/v1/account/sign-up", "", { email: customer.email, password })).status).toBe(202);
    expect((await call("/v1/account/verify", "", { hash: "invalid", type: "email" })).status).toBe(401);
    expect(await (await call("/v1/account/verify", "", { hash: "verified-signup", type: "email" })).json()).toMatchObject({ role: "customer" });
    expect(await (await call("/v1/account/sign-in", "", { email: customer.email, password })).json()).toMatchObject({ role: "customer" });
    expect((await call("/v1/account/recover", "", { email: customer.email })).status).toBe(202);
    expect(await (await call("/v1/account/verify", "", { hash: recovery, type: "recovery" })).json()).toEqual({ access_token: "customer" });
    expect((await call("/v1/account/reset", "customer", { password })).status).toBe(200);
    expect(updatedPassword).toBe(password);
    expect((await call("/v1/account/google", "", { challenge: "a".repeat(43) })).status).toBe(200);
    expect((await call("/v1/account/exchange", "", { code: "google-code", verifier: "b".repeat(43) })).status).toBe(401);
    expect(await (await call("/v1/account/exchange", "", { code: "google-code", verifier: "a".repeat(43) })).json()).toMatchObject({ role: "customer" });

    expect((await call("/v1/admin/workspace", testToken)).status).toBe(200);
    expect((await call("/v1/admin/workspace", "admin")).status).toBe(200);
    expect((await call("/v1/admin/workspace", "customer")).status).toBe(401);
    expect((await call("/v1/account/access", testToken)).status).toBe(403);
    const first = seed.companies[0]!;
    const second = seed.companies[1]!;
    const grant = { kind: "membership", userId: customer.id, companyId: first.id, active: true };
    expect((await call("/v1/account/access", testToken, grant)).status).toBe(403);
    expect((await call("/v1/account/access", "customer", grant)).status).toBe(403);
    expect((await call("/v1/account/company-request", "customer", { name: first.name })).status).toBe(200);
    expect(await (await call("/v1/account/workspace", "customer")).json()).toMatchObject({ companies: [], orders: [], bills: [] });
    expect(await (await call("/v1/account/access", "admin")).json()).toMatchObject({
      people: [{ id: customer.id, requestedCompany: first.name }],
    });
    expect((await call("/v1/account/access", "admin", grant)).status).toBe(200);
    expect((await call("/v1/account/access", "admin", grant)).status).toBe(200);
    const workspace = await (await call("/v1/account/workspace", "customer")).json();
    expect(workspace.companies).toEqual([{ id: first.id, name: first.name }]);
    for (const records of [workspace.orders, workspace.deliveries, workspace.bills]) {
      expect(records.length).toBeGreaterThan(0);
      expect(records.every((record: { companyId: string }) => record.companyId === first.id)).toBe(true);
    }
    expect(JSON.stringify(workspace)).not.toContain(second.name);
    expect(JSON.stringify(workspace)).not.toContain("billingAddress");
    expect((await call("/v1/account/access", "admin", { ...grant, active: false })).status).toBe(200);
    expect(await (await call("/v1/account/workspace", "customer")).json()).toMatchObject({ companies: [], orders: [], deliveries: [], bills: [] });
    const staffGrant = { kind: "staff", userId: customer.id, active: true };
    expect((await call("/v1/account/access", "admin", staffGrant)).status).toBe(200);
    expect((await call("/v1/admin/workspace", "customer")).status).toBe(200);
    expect((await call("/v1/account/access", "customer")).status).toBe(403);
    expect((await call("/v1/account/access", "admin", { ...staffGrant, active: false })).status).toBe(200);
    expect((await call("/v1/admin/workspace", "customer")).status).toBe(401);
    expect((await db.query("select kind from drinkpure.account_email_jobs order by kind")).rows).toEqual([
      { kind: "company-access" }, { kind: "welcome" },
    ]);
  } finally {
    await embedded.close();
  }
}, 30_000);

it("renders customer email templates with escaped customer content and a plain-text version", () => {
  const mail = renderAccountEmail("company-access", "https://drinkpure.example", "<Example>");
  expect(mail.html).toContain("&lt;Example&gt;");
  expect(mail.html).not.toContain("<Example>");
  expect(mail.text).toContain("<Example>");
  expect(mail.text).toContain("https://drinkpure.example/account");
});
