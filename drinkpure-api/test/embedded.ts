import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import type { Database, Query } from "../src/database.ts";
import type { AuthProvider } from "../src/auth.ts";

export const testIdentity = {
  id: "77b4dba9-29d3-48d7-bfd9-0d12732a4824",
  email: "staff@drinkpure.example",
};
export const testToken = "embedded-postgres-test-access";
export const testRefresh = "embedded-postgres-test-refresh";

export async function embeddedDatabase() {
  const pg = new PGlite();
  await pg.exec("create schema auth; create table auth.users(id uuid primary key);");
  const migrations = new URL("../db/migrations/", import.meta.url);
  for (const filename of (await readdir(migrations)).filter((file) => file.endsWith(".sql")).sort()) {
    await pg.exec(await readFile(new URL(filename, migrations), "utf8"));
  }
  await pg.query("insert into auth.users values ($1)", [testIdentity.id]);
  await pg.query("insert into drinkpure.staff (user_id) values ($1)", [testIdentity.id]);
  await pg.query(
    "insert into drinkpure.drivers (id, name) values ('test-driver', 'Integration Driver')",
  );
  const db: Database = {
    query: (query, params) => pg.query(query, params),
    transaction: (work) =>
      pg.transaction((tx) => work(((query, params) => tx.query(query, params)) as Query)),
  };
  return { db, close: () => pg.close() };
}

export function testAuth(password: string): AuthProvider {
  const session = { access_token: testToken, refresh_token: testRefresh, expires_in: 3_600 };
  return {
    password: async (email, supplied) =>
      email === testIdentity.email && password === supplied ? session : null,
    refresh: async (token) => (token === testRefresh ? session : null),
    user: async (token) => (token === testToken ? testIdentity : null),
    revoke: async () => {},
  };
}
