import pg from "pg";
import type { AdminData } from "./domain/records.ts";
import { refreshAdminRecords } from "./domain/admin-operations.ts";

export type Query = <T extends Record<string, unknown> = Record<string, unknown>>(
  sql: string,
  params?: unknown[],
) => Promise<{ rows: T[] }>;

export interface Database {
  query: Query;
  transaction<T>(work: (query: Query) => Promise<T>): Promise<T>;
}

export function createDatabase(connectionString: string, ssl: boolean, ca?: string): Database {
  const connection = new URL(connectionString);
  for (const parameter of ["sslmode", "sslcert", "sslkey", "sslrootcert"]) {
    if (connection.searchParams.has(parameter)) {
      throw new Error("Configure database TLS with DATABASE_SSL and DATABASE_CA_CERT.");
    }
  }
  const pool = new pg.Pool({
    connectionString,
    ssl: ssl ? { rejectUnauthorized: true, ...(ca ? { ca } : {}) } : false,
    max: 5,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 15_000,
  });
  pool.on("error", (error) => console.error("An idle database connection failed", error.name));
  return {
    query: (sql, params) => pool.query(sql, params),
    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const result = await work((sql, params) => client.query(sql, params));
        await client.query("commit");
        return result;
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

const collections = [
  "companies",
  "contacts",
  "locations",
  "products",
  "orders",
  "deliveries",
  "adjustments",
  "bills",
  "payments",
  "audit",
] as const;

type Persisted = Pick<AdminData, (typeof collections)[number] | "warehouse" | "drivers">;

const companyScope: Partial<Record<(typeof collections)[number], string>> = {
  companies: "id = any($1::text[])",
  orders: "company_id = any($1::text[])",
  deliveries: "order_id in (select id from drinkpure.orders where company_id = any($1::text[]))",
  bills: "company_id = any($1::text[])",
  payments: "bill_id in (select id from drinkpure.bills where company_id = any($1::text[]))",
};

function workspaceQuery(scoped: boolean) {
  return `select jsonb_build_object(
    ${collections.map((name) => {
      const predicate = scoped && name !== "products" ? ` where ${companyScope[name] ?? "false"}` : "";
      return `'${name}', coalesce((select jsonb_agg(payload order by id) from drinkpure.${name}${predicate}), '[]'::jsonb)`;
    }).join(",")},
    'drivers', coalesce((select jsonb_agg(name order by name) from drinkpure.drivers where active), '[]'::jsonb),
    'warehouse', (select to_jsonb(warehouse) from drinkpure.warehouse)
  ) as workspace`;
}

export async function readWorkspace(query: Query, now: Date, companyIds?: string[]): Promise<AdminData> {
  const { rows } = await query<{ workspace: Persisted }>(workspaceQuery(!!companyIds), companyIds ? [companyIds] : []);
  const workspace = rows[0]?.workspace;
  if (!workspace?.warehouse) throw new Error("The workspace tables are not initialized.");
  return refreshAdminRecords(
    {
      ...workspace,
      asOf: { day: "", time: "" },
      monthStart: "",
      previousMonth: "",
      stockReservations: [],
      stockMovements: [],
      acceptedLines: [],
      inventory: workspace.products.map(({ id }) => ({ productId: id, openingQuantity: 0 })),
    },
    now,
  );
}

export async function persistChanges(query: Query, previous: AdminData, current: AdminData) {
  for (const table of collections) {
    const before = new Map(previous[table].map((item) => [item.id, JSON.stringify(item)]));
    for (const item of current[table]) {
      const json = JSON.stringify(item);
      if (before.get(item.id) === json) continue;
      await query(
        `insert into drinkpure.${table} (id, payload) values ($1, $2)
         on conflict (id) do update set payload = excluded.payload`,
        [item.id, json],
      );
    }
  }
}
