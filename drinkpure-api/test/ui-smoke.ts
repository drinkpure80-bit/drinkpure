import { strict as assert } from "node:assert";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { createApp } from "../src/app.ts";
import { persistChanges, readWorkspace } from "../src/database.ts";
import { createApiServer } from "../src/http.ts";
import { embeddedDatabase, testAuth, testIdentity } from "./embedded.ts";
import { createAdminDemoData } from "./fixtures.ts";

const port = Number(process.env["UI_SMOKE_PORT"] ?? 18080);
const origin = `http://127.0.0.1:${port}`;
const apiKey = crypto.randomUUID() + crypto.randomUUID();
const password = crypto.randomUUID();
const now = new Date("2026-12-07T09:00:00Z");
const embedded = await embeddedDatabase();
const app = createApp({ auth: testAuth(password), db: embedded.db, key: apiKey, now: () => now });
const api = createApiServer(app);
let ui: ChildProcess | undefined;
let logs = "";

const publicRoutes = [
  "/",
  "/about",
  "/compare",
  "/contact?plan=pro&product=1l-bottle",
  "/plans",
  "/products",
  "/products/20l-jar",
  "/products/1l-bottle",
  "/products/500ml-bottle",
  "/products/glass-bottle",
  "/privacy",
  "/terms",
  "/admin/sign-in",
];

async function page(path: string, cookie?: string, status = 200) {
  const response = await fetch(origin + path, {
    ...(cookie ? { headers: { cookie } } : {}),
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, status, path);
  const html = await response.text();
  if (status === 200) {
    assert.match(html, /<h1[\s>]/, path);
    assert.doesNotMatch(
      html,
      /Something went wrong|DrinkPure API could not be reached|Internal Server Error/,
      path,
    );
  }
  return html;
}

try {
  const seed = createAdminDemoData(now);
  await embedded.db.transaction(async (query) => {
    const before = await readWorkspace(query, now);
    await persistChanges(query, before, seed);
    for (const driver of seed.drivers) {
      await query("insert into drinkpure.drivers(id, name) values ($1, $1)", [driver]);
    }
  });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  const address = api.address();
  assert.ok(address && typeof address === "object");
  ui = spawn(
    process.execPath,
    [
      "node_modules/vite/bin/vite.js",
      "dev",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
      "--strictPort",
    ],
    {
      cwd: fileURLToPath(new URL("../../drinkpure-ui", import.meta.url)),
      env: {
        ...process.env,
        DRINKPURE_API_URL: `http://127.0.0.1:${address.port}`,
        DRINKPURE_INTERNAL_API_KEY: apiKey,
        DRINKPURE_SESSION_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  ui.stdout?.on("data", (chunk) => {
    logs = (logs + String(chunk)).slice(-3500);
  });
  ui.stderr?.on("data", (chunk) => {
    logs = (logs + String(chunk)).slice(-3500);
  });
  let ready = false;
  for (let attempt = 0; attempt < 80 && ui.exitCode === null; attempt++) {
    try {
      await (await fetch(origin, { signal: AbortSignal.timeout(1000) })).body?.cancel();
      ready = true;
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  assert.ok(ready, "UI started");
  for (const path of publicRoutes) await page(path);
  await page("/products/missing-product", undefined, 404);
  await page("/missing-page", undefined, 404);
  await page("/admin/orders", undefined, 307);

  const login = await fetch(`${origin}/admin/sign-in`, {
    method: "POST",
    redirect: "manual",
    headers: { origin },
    body: new URLSearchParams({ email: testIdentity.email, password }),
  });
  assert.equal(login.status, 303);
  assert.equal(login.headers.get("location"), "/admin");
  const session = login.headers
    .getSetCookie()
    .find((cookie) => /^drinkpure-session=[^;]/.test(cookie) && !cookie.includes("Max-Age=0"));
  assert.ok(session?.includes("HttpOnly"));
  const cookie = session?.split(";")[0];
  assert.ok(cookie);

  const company = seed.companies[0]!.id;
  const order = seed.orders[0]!.id;
  const delivery = seed.deliveries[0]!.id;
  const bill = seed.bills[0]!.id;
  const adminRoutes = [
    "/admin",
    "/admin/companies",
    "/admin/companies/new",
    `/admin/companies/${company}`,
    `/admin/companies/${company}/edit`,
    `/admin/companies/${company}/contacts`,
    `/admin/companies/${company}/locations`,
    "/admin/stock",
    "/admin/stock/adjust",
    "/admin/stock/movements",
    "/admin/orders",
    "/admin/orders/new",
    `/admin/orders/${order}`,
    "/admin/deliveries",
    "/admin/deliveries/new",
    `/admin/deliveries/${delivery}`,
    `/admin/deliveries/${delivery}/reconcile`,
    "/admin/billing",
    "/admin/billing/payments",
    `/admin/billing/bills/${bill}`,
    `/admin/billing/bills/${bill}/payment`,
  ];
  for (const path of adminRoutes) await page(path, cookie);
  await page("/admin/companies/missing-company", cookie, 404);
  const profile = await page(`/admin/companies/${company}`, cookie);
  assert.match(profile, /Asterline Technologies/);
  const signOut = await fetch(origin + "/admin", {
    method: "POST",
    redirect: "manual",
    headers: { origin, cookie },
  });
  assert.equal(signOut.status, 303);
  assert.equal(signOut.headers.get("location"), "/admin/sign-in");
  console.info(
    `Rendered ${publicRoutes.length + adminRoutes.length} UI paths against the HTTP API. Redirects, missing records, and sign-out passed.`,
  );
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  ui?.kill();
  api.closeAllConnections();
  api.close();
  await embedded.close();
}
