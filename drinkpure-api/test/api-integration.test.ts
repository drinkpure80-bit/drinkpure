import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { createSupabaseAuth } from "../src/auth.ts";
import { deliverQueuedEmails } from "../src/email.ts";
import type { AdminCommand } from "../src/domain/admin-command.ts";
import type { AdminData } from "../src/domain/records.ts";
import { embeddedDatabase, testIdentity, testAuth, testToken, testRefresh } from "./embedded.ts";

const now = new Date("2026-12-07T09:00:00Z");
const key = "embedded-key-only-for-api-integration-tests";
const auth = testAuth("test-fixture-password");
let embedded: Awaited<ReturnType<typeof embeddedDatabase>>;
let handle: ReturnType<typeof createApp>;

beforeAll(async () => {
  embedded = await embeddedDatabase();
  handle = createApp({ auth, db: embedded.db, key, now: () => now });
}, 30_000);
afterAll(async () => {
  await embedded?.close();
});

function call(path: string, payload?: object, token = testToken, internal = key) {
  return handle(
    new Request(new URL(path, "http://api.test"), {
      headers: { "x-drinkpure-key": internal, authorization: `Bearer ${token}` },
      ...(payload ? { method: "POST", body: JSON.stringify(payload) } : {}),
    }),
  );
}

async function command(command: AdminCommand, commandKey = crypto.randomUUID()) {
  const response = await call("/v1/admin/commands", { key: commandKey, command });
  expect(response.status).toBe(200);
  return response.json() as Promise<{ ok: boolean; record: string; message?: string }>;
}

describe("API with initialized Postgres", () => {
  it("rejects anonymous and inactive staff and returns a session to active staff", async () => {
    expect((await call("/health", undefined, "", "")).status).toBe(200);
    expect((await call("/v1/admin/workspace", undefined, testToken, "")).status).toBe(401);
    expect((await call("/v1/admin/workspace", undefined, "bad-token")).status).toBe(401);
    expect(
      (await call("/v1/auth/sign-in", { email: testIdentity.email, password: "wrong" })).status,
    ).toBe(401);
    expect(
      (
        await call("/v1/auth/sign-in", {
          email: testIdentity.email,
          password: "test-fixture-password",
        })
      ).status,
    ).toBe(200);
    expect((await call("/v1/auth/refresh", { token: testRefresh })).status).toBe(200);
    await embedded.db.query("update drinkpure.staff set active = false");
    expect((await call("/v1/admin/workspace")).status).toBe(401);
    await embedded.db.query("update drinkpure.staff set active = true");
  });

  it("persists orders, validates retry keys, and bills accepted units after dispatch", async () => {
    const first = (await (await call("/v1/admin/workspace")).json()) as { data: AdminData };
    expect(first.data.companies).toEqual([]);
    expect(first.data.products).toHaveLength(4);
    const { record: companyId } = await command({
      type: "company",
      name: "Integration Offices",
      city: "Bengaluru",
      primaryContact: "Operations",
      primaryContactEmail: "ops@example.test",
      billingContact: "Billing",
      billingAddress: "Billing address",
      phone: "",
    });
    const { record: locationId } = await command({
      type: "location",
      companyId,
      name: "Reception",
      address: "Delivery address",
      contact: "Operations",
      instructions: "",
    });
    const stockId = crypto.randomUUID();
    const receipt = {
      type: "stock",
      productId: "1l-bottle",
      kind: "receipt",
      quantity: 12,
      reason: "Opening stock",
      reference: "",
    } as const;
    const recorded = await command(receipt, stockId);
    expect(recorded.ok).toBe(true);
    expect(await command(receipt, stockId)).toEqual(recorded);
    expect((await command({ ...receipt, quantity: 20 }, stockId)).ok).toBe(false);

    const { record: orderId } = await command({
      type: "order",
      companyId,
      locationId,
      placedOn: "2026-12-07",
      requestedOn: "2026-12-07",
      confirm: true,
      lines: [{ productId: "1l-bottle", quantity: 10, unitPriceMinor: 28_800 }],
    });
    const lineId = `${orderId}-1`;
    const { record: deliveryId } = await command({
      type: "schedule",
      orderId,
      day: "2026-12-07",
      start: "10:00",
      end: "12:00",
      assignee: "Integration Driver",
      lines: [{ id: lineId, quantity: 10 }],
    });
    expect((await command({ type: "dispatch", id: deliveryId })).ok).toBe(true);
    expect(
      (await command({ type: "complete", id: deliveryId, lines: [{ id: lineId, accepted: 8 }] }))
        .ok,
    ).toBe(true);
    expect(
      (
        await command({
          type: "reconcile",
          id: deliveryId,
          reason: "Sellable return",
          lines: [{ id: lineId, returned: 2, damaged: 0 }],
        })
      ).ok,
    ).toBe(true);

    const profile = await (await call(`/v1/admin/company-profile?company=${companyId}`)).json();
    expect(profile).toMatchObject({ report: { bottlesOrdered: 120, billed: 230_400 } });
    const { data } = (await (await call("/v1/admin/workspace")).json()) as { data: AdminData };
    expect(data.orders[0]?.id).toBe(orderId);
    expect(data.bills[0]?.lines).toHaveLength(1);
    const billId = data.bills[0]?.id ?? "";
    const payment = {
      type: "payment",
      id: billId,
      amount: 10_000,
      day: "2026-12-07",
      method: "UPI",
      reference: "integration-ref",
    } as const;
    expect((await command(payment)).ok).toBe(true);
    expect((await command(payment)).ok).toBe(false);
    expect(await (await call(`/v1/admin/dashboard?company=${companyId}`)).json()).toMatchObject({
      bottlesOrdered: 120,
      billedMinor: 230_400,
      paidMinor: 10_000,
    });
    expect((await call("/v1/admin/company-profile?company=missing")).status).toBe(404);
  });

  it("persists a quote and sends one internal notification through the Resend adapter", async () => {
    const id = crypto.randomUUID();
    const quote = {
      companyName: "Integration Offices",
      contactPerson: "Example Contact",
      workEmail: "contact@example.test",
      phone: "",
      employees: 20,
      products: ["1l-bottle"],
      plan: "business",
      deliveryFrequency: "weekly",
      message: "",
    };
    expect((await call("/v1/quotes", { id, quote, source: "127.0.0.1" })).status).toBe(201);
    expect((await call("/v1/quotes", { id, quote, source: "127.0.0.1" })).status).toBe(200);
    expect(
      (await call("/v1/quotes", { id, quote: { ...quote, employees: 5 }, source: "127.0.0.1" }))
        .status,
    ).toBe(409);
    const messages: RequestInit[] = [];
    const transport: typeof fetch = async (_url, options) => {
      if (options) messages.push(options);
      return Response.json({ id: "provider-test-id" });
    };
    const settings = { key: "example-key", from: "test@example.test", to: "desk@example.test" };
    await deliverQueuedEmails(embedded.db, settings, transport);
    await deliverQueuedEmails(embedded.db, settings, transport);
    expect(messages).toHaveLength(1);
    expect(JSON.parse(String(messages[0]?.body))).toMatchObject({
      to: ["desk@example.test"],
      reply_to: "contact@example.test",
    });
    expect(
      (
        await embedded.db.query(
          "select provider_id from drinkpure.email_outbox where quote_id = $1",
          [id],
        )
      ).rows[0]?.["provider_id"],
    ).toBe("provider-test-id");
  });
});

it("sends password and user verification requests to the Supabase Auth API", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const provider = createSupabaseAuth(
    "https://example.supabase.co",
    "publishable-test",
    async (input, init) => {
      calls.push({ url: String(input), init });
      return String(input).endsWith("/user")
        ? Response.json({ ...testIdentity, email_confirmed_at: "2026-12-07T09:00:00Z" })
        : Response.json({ access_token: testToken, refresh_token: testRefresh, expires_in: 3600 });
    },
  );
  const session = await provider.password(testIdentity.email, "test-password");
  expect(await provider.user(session!.access_token)).toEqual(testIdentity);
  expect(calls[0]?.url).toBe("https://example.supabase.co/auth/v1/token?grant_type=password");
  expect(new Headers(calls[1]?.init?.headers).get("authorization")).toBe(`Bearer ${testToken}`);
});
