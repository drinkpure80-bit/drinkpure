import type { Identity } from "./auth.ts";
import { readWorkspace, type Database } from "./database.ts";
import type { AccessChange, AccessWorkspace, CustomerWorkspace } from "./domain/accounts.ts";
import { deliveryLabels } from "./domain/admin-dashboard-report.ts";
import { deliveryStatus, orderLabels, orderState } from "./domain/admin-operations.ts";
import { getBillAmounts } from "./domain/admin-monthly-totals.ts";

export async function registerAccount(db: Database, identity: Identity, sendWelcome: boolean) {
  await db.transaction(async (query) => {
    await query(
      `insert into drinkpure.customer_profiles(user_id, email) values ($1, $2)
       on conflict (user_id) do update set email = excluded.email`, [identity.id, identity.email],
    );
    if (!sendWelcome) return;
    await query(
      `insert into drinkpure.account_email_jobs(user_id, kind, recipient)
       values ($1, 'welcome', $2) on conflict (user_id, kind, company_id, quote_id) do nothing`,
      [identity.id, identity.email],
    );
  });
}

export async function customerWorkspace(db: Database, identity: Identity, now: Date): Promise<CustomerWorkspace> {
  const { rows } = await db.query<{ id: string; requested: string | null }>(
    `select m.company_id as id, p.requested_company as requested
     from drinkpure.customer_profiles p
     left join drinkpure.customer_memberships m on m.user_id = p.user_id and m.active
       and exists (select 1 from drinkpure.companies c
         where c.id = m.company_id and c.payload->>'archived' is distinct from 'true')
     where p.user_id = $1`, [identity.id],
  );
  const ids = rows.map((row) => row.id).filter(Boolean);
  const data = await readWorkspace(db.query, now, ids);
  const orders = data.orders.filter((order) => order.placedOn && order.placedOn <= data.asOf.day);
  const orderCompanies = new Map(orders.map((order) => [order.id, order.companyId]));
  return {
    email: identity.email,
    requestedCompany: rows[0]?.requested ?? null,
    companies: data.companies.map(({ id, name }) => ({ id, name })),
    orders: orders.map((order) => ({
      id: order.id, companyId: order.companyId, placedOn: order.placedOn!, requestedOn: order.requestedOn,
      status: orderLabels[orderState(data, order)],
      lines: order.lines.map((line) => ({
        product: line.productName ?? line.productId, quantity: line.quantity, unit: line.unit ?? "",
      })),
    })),
    deliveries: data.deliveries.flatMap((item) => {
      const companyId = orderCompanies.get(item.orderId);
      return companyId ? [{
        id: item.id, orderId: item.orderId, companyId, day: item.day, start: item.windowStart,
        end: item.windowEnd, status: deliveryLabels[deliveryStatus(item)],
      }] : [];
    }),
    bills: data.bills.map((bill) => ({
      id: bill.id, companyId: bill.companyId, month: bill.month, ...getBillAmounts(data, bill),
      payments: data.payments.filter((payment) => payment.billId === bill.id && payment.day <= data.asOf.day)
        .map(({ id, day, amountMinor, method }) => ({ id, day, amountMinor, method })),
    })),
  };
}

export async function requestCompany(db: Database, identity: Identity, name: string) {
  await registerAccount(db, identity, true);
  await db.query("update drinkpure.customer_profiles set requested_company = $2 where user_id = $1", [identity.id, name]);
}

export async function accessWorkspace(db: Database): Promise<AccessWorkspace> {
  const people = await db.query<AccessWorkspace["people"][number]>(`
    select p.user_id as id, p.email, p.requested_company as "requestedCompany", s.role,
      coalesce(s.active, false) as "staffActive",
      coalesce((select array_agg(m.company_id order by m.company_id)
        from drinkpure.customer_memberships m where m.user_id = p.user_id and m.active), array[]::text[]) as "companyIds"
    from drinkpure.customer_profiles p left join drinkpure.staff s on s.user_id = p.user_id
    order by p.email`);
  const companies = await db.query<{ id: string; name: string }>(`
    select id, payload->>'name' as name from drinkpure.companies
    where payload->>'archived' is distinct from 'true' order by name`);
  return { people: people.rows, companies: companies.rows };
}

export async function changeAccess(db: Database, actor: Identity, change: AccessChange) {
  return db.transaction(async (query) => {
    await query("select id from drinkpure.workspace_lock where id = 1 for update");
    // Recheck under the write lock before touching roles or company membership.
    const authorized = await query("select 1 from drinkpure.staff where user_id = $1 and role = 'admin' and active", [actor.id]);
    if (!authorized.rows.length) return false;
    const { rows } = await query<{ email: string; role: string | null }>(
      `select p.email, s.role from drinkpure.customer_profiles p
       left join drinkpure.staff s on s.user_id = p.user_id where p.user_id = $1`, [change.userId],
    );
    const target = rows[0];
    if (!target || target.role === "admin") return false;
    if (change.kind === "staff") {
      await query(
        `insert into drinkpure.staff (user_id, active) values ($1, $2)
         on conflict (user_id) do update set active = excluded.active where drinkpure.staff.role = 'staff'`,
        [change.userId, change.active],
      );
    } else {
      const company = await query<{ name: string }>(
        `select payload->>'name' as name from drinkpure.companies
         where id = $1 and payload->>'archived' is distinct from 'true'`, [change.companyId],
      );
      const companyName = company.rows[0]?.name;
      if (!companyName && change.active) return false;
      if (change.active) {
        await query(
          `insert into drinkpure.customer_memberships(user_id, company_id, active)
           values ($1, $2, true) on conflict (user_id, company_id) do update set active = true`,
          [change.userId, change.companyId],
        );
        await query(
          `insert into drinkpure.account_email_jobs(user_id, kind, company_id, recipient, company_name)
           values ($1, 'company-access', $2, $3, $4) on conflict (user_id, kind, company_id, quote_id) do nothing`,
          [change.userId, change.companyId, target.email, companyName],
        );
      } else {
        await query(
          "update drinkpure.customer_memberships set active = false where user_id = $1 and company_id = $2",
          [change.userId, change.companyId],
        );
      }
    }
    await query(
      "insert into drinkpure.access_audit(actor_id, user_id, action, details) values ($1, $2, $3, $4)",
      [actor.id, change.userId, change.kind, JSON.stringify(change)],
    );
    return true;
  });
}
