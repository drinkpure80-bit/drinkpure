import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RecordTable } from "@/components/admin/AdminOperationsUI";
import { formatDay, formatMonth, money, refLabel } from "@/lib/admin-ui-format";
import { Button } from "@/components/ui/DrinkPureUI";
import { accountHeaders } from "@/lib/account-headers";
import { getCustomerWorkspace } from "@/lib/customer-account";
import { accountRequest, isSameOriginForm, signOutAdmin } from "@/server/admin-auth";
import { accountRedirect } from "@/server/customer-auth";

export const Route = createFileRoute("/account/")({
  validateSearch: (search: Record<string, unknown>): { message?: string | undefined } => ({
    message: typeof search["message"] === "string" ? search["message"] : undefined,
  }),
  headers: accountHeaders,
  head: () => ({ meta: [{ title: "Your account | DrinkPure" }] }),
  loader: () => getCustomerWorkspace(),
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginForm(request))
          return new Response("Forbidden", { status: 403, headers: accountHeaders() });
        const form = await request.formData().catch(() => null);
        if (form?.get("intent") === "logout") {
          await signOutAdmin().catch(() => undefined);
          return accountRedirect("/account/sign-in");
        }
        const name = form?.get("name");
        if (typeof name !== "string" || name.trim().length < 2 || name.length > 150)
          return accountRedirect("/account?message=invalid");
        await accountRequest("/v1/account/company-request", { name });
        return accountRedirect("/account?message=requested");
      },
    },
  },
  component: CustomerAccount,
});

function CustomerAccount() {
  const workspace = Route.useLoaderData();
  const message = Route.useSearch().message;
  const [selected, setSelected] = useState("");
  const names = new Map(workspace.companies.map((company) => [company.id, company.name]));
  const visible = (id: string) => !selected || selected === id;
  const panel = "rounded-2xl border border-border-subtle bg-card p-4 sm:p-6";
  return (
    <section className="dp-section bg-background">
      <div className="dp-container grid gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-ink-secondary">{workspace.email}</p>
            <h1 className="dp-h1 text-navy">Your account</h1>
          </div>
          <form method="post" action="/account">
            <Button type="submit" variant="outline" name="intent" value="logout">
              Sign out
            </Button>
          </form>
        </header>
        <section className={panel}>
          <h2 className="text-xl font-semibold text-navy">
            {workspace.companies.length ? "Company access" : "Connect to your company"}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            {workspace.companies.length
              ? "Choose a company to view its records."
              : "Ask the DrinkPure team to confirm your company before viewing its records."}
          </p>
          {workspace.companies.length > 0 && (
            <label className="mt-3 inline-flex flex-wrap items-center gap-2 text-sm">
              Company
              <select
                className="rounded-lg border border-border bg-background p-2"
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
              >
                <option value="">All approved companies</option>
                {workspace.companies.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!!workspace.requestedCompany && (
            <p className="mt-3 text-sm">Most recent request: {workspace.requestedCompany}</p>
          )}
          {message === "requested" && (
            <p role="status" className="mt-3 text-sm">
              Company access request saved.
            </p>
          )}
          {message === "invalid" && (
            <p role="alert" className="mt-3 text-sm">
              Enter a valid company name.
            </p>
          )}
          <form method="post" action="/account" className="mt-4 flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm">
              Company name
              <input
                name="name"
                className="rounded-lg border border-border bg-background p-2"
                minLength={2}
                maxLength={150}
                required
              />
            </label>
            <Button type="submit" size="sm">
              Request access
            </Button>
          </form>
        </section>
        {!!workspace.companies.length && (
          <>
            <section className={panel}>
              <h2 className="mb-3 text-xl font-semibold text-navy">Orders</h2>
              <RecordTable
                label="Company orders"
                columns={["Order", "Company", "Placed", "Requested", "Products", "Status"]}
                rows={workspace.orders
                  .filter((order) => visible(order.companyId))
                  .map((order) => ({
                    id: order.id,
                    cells: [
                      refLabel(order.id),
                      names.get(order.companyId),
                      formatDay(order.placedOn),
                      formatDay(order.requestedOn),
                      order.lines
                        .map((line) => `${line.quantity} ${line.unit} · ${line.product}`)
                        .join(", "),
                      order.status,
                    ],
                  }))}
                empty="No orders yet."
              />
            </section>
            <section className={panel}>
              <h2 className="mb-3 text-xl font-semibold text-navy">Deliveries</h2>
              <RecordTable
                label="Company deliveries"
                columns={["Delivery", "Order", "Company", "Date", "Window (IST)", "Status"]}
                rows={workspace.deliveries
                  .filter((item) => visible(item.companyId))
                  .map((item) => ({
                    id: item.id,
                    cells: [
                      refLabel(item.id),
                      refLabel(item.orderId),
                      names.get(item.companyId),
                      formatDay(item.day),
                      `${item.start}–${item.end}`,
                      item.status,
                    ],
                  }))}
                empty="No deliveries yet."
              />
            </section>
            <section className={panel}>
              <h2 className="mb-3 text-xl font-semibold text-navy">Bills and payments</h2>
              <RecordTable
                label="Company bills"
                columns={["Bill", "Company", "Month", "Billed", "Paid", "Balance", "Payments"]}
                rows={workspace.bills
                  .filter((bill) => visible(bill.companyId))
                  .map((bill) => ({
                    id: bill.id,
                    cells: [
                      refLabel(bill.id),
                      names.get(bill.companyId),
                      formatMonth(bill.month),
                      money(bill.billed),
                      money(bill.paid),
                      money(bill.balance),
                      bill.payments.length ? (
                        <ul className="space-y-1">
                          {bill.payments.map((payment) => (
                            <li key={payment.id}>
                              {formatDay(payment.day)} · {money(payment.amountMinor)} ·{" "}
                              {payment.method}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        "No payments"
                      ),
                    ],
                  }))}
                empty="No bills yet."
              />
            </section>
          </>
        )}
        <Link to="/contact" className="text-sm text-primary underline">
          Contact DrinkPure
        </Link>
      </div>
    </section>
  );
}
