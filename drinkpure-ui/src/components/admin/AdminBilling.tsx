import { Link, useNavigate } from "@tanstack/react-router";
import { adminPaymentMethods } from "@domain/records";
import { getBillAmounts } from "@domain/admin-monthly-totals";
import type { AdminSearch } from "@/lib/admin-search";
import type { AdminWorkspace } from "@/lib/admin-workspace";
import {
  Field,
  Filters,
  Metrics,
  MutationForm,
  PageHeading,
  Pager,
  Panel,
  RecordTable,
  Status,
  WorkspaceShell,
} from "./AdminOperationsUI";
import {
  formatDay,
  formatMonth,
  matchesSearch,
  minor,
  money,
  pageRecords,
  refLabel,
  str,
  withinDates,
} from "@/lib/admin-ui-format";
import { useListNavigation } from "./useAdminListNavigation";

type Props = { workspace: AdminWorkspace; search: AdminSearch };

export function AdminBilling({
  workspace,
  search,
  payments = false,
}: Props & { payments?: boolean }) {
  const { data } = workspace;
  const update = useListNavigation(search);
  const companies = new Map(data.companies.map(({ id, name }) => [id, name]));
  const bills = new Map(data.bills.map((bill) => [bill.id, bill]));
  const billRows = data.bills
    .map((bill) => ({ ...bill, ...getBillAmounts(data, bill) }))
    .filter((bill) => {
      const status = search.status;
      return (
        (!search.company || bill.companyId === search.company) &&
        (!search.month || bill.month === search.month) &&
        (!status ||
          (status === "overdue"
            ? bill.balance > 0 && !!bill.dueOn && bill.dueOn < data.asOf.day
            : status === "outstanding"
              ? bill.balance > 0 && !!bill.issuedOn
              : status === "settled"
                ? bill.settled
                : !bill.settled && !!bill.issuedOn)) &&
        matchesSearch([bill.id, companies.get(bill.companyId) ?? ""], search.q)
      );
    })
    .sort(
      (a, b) =>
        b.month.localeCompare(a.month) ||
        (companies.get(a.companyId) ?? "").localeCompare(companies.get(b.companyId) ?? ""),
    );
  const paymentRows = data.payments
    .filter((payment) => {
      const bill = bills.get(payment.billId);
      return (
        (!search.company || bill?.companyId === search.company) &&
        withinDates(payment.day, search) &&
        matchesSearch(
          [
            payment.id,
            payment.reference,
            payment.billId,
            companies.get(bill?.companyId ?? "") ?? "",
          ],
          search.q,
        )
      );
    })
    .sort((a, b) => b.day.localeCompare(a.day));
  const billPage = pageRecords(billRows, search);
  const paymentPage = pageRecords(paymentRows, search);
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={payments ? "Payments" : "Bills & payments"}
        subtitle={`As of ${formatDay(data.asOf.day)}`}
        back={payments && <Link to="/admin/billing">Billing</Link>}
        action={
          !payments && (
            <Link className="admin-ops-link" to="/admin/billing/payments">
              View payments
            </Link>
          )
        }
      />
      {!payments ? (
        <>
          <Metrics
            items={[
              { label: "Matching bills", value: billRows.length },
              {
                label: "Billed",
                value: money(billRows.reduce((sum, bill) => sum + bill.billed, 0)),
              },
              { label: "Paid", value: money(billRows.reduce((sum, bill) => sum + bill.paid, 0)) },
              {
                label: "Balance",
                value: money(billRows.reduce((sum, bill) => sum + bill.balance, 0)),
              },
            ]}
          />
          <Panel title="Monthly bills">
            <Filters
              search={search}
              update={update}
              fields={[
                { key: "q", label: "Bill or company" },
                { key: "company", label: "Company", options: [...companies] },
                { key: "month", label: "Billing month", type: "month" },
                {
                  key: "status",
                  label: "Status",
                  options: [
                    ["settled", "Settled"],
                    ["unsettled", "Not settled"],
                    ["outstanding", "Outstanding"],
                    ["overdue", "Overdue"],
                  ],
                },
              ]}
            />
            <RecordTable
              label="Monthly bills"
              columns={["Bill", "Company", "Month", "Billed", "Paid", "Balance", "Settlement"]}
              rows={billPage.items.map((bill) => ({
                id: bill.id,
                cells: [
                  <Link
                    to="/admin/billing/bills/$billId"
                    params={{ billId: bill.id }}
                    search={search}
                  >
                    {refLabel(bill.id)}
                  </Link>,
                  <Link to="/admin/companies/$companyId" params={{ companyId: bill.companyId }}>
                    {companies.get(bill.companyId)}
                  </Link>,
                  formatMonth(bill.month),
                  money(bill.billed),
                  money(bill.paid),
                  money(bill.balance),
                  <Status
                    state={bill.settled ? "delivered" : bill.issuedOn ? "failed" : "scheduled"}
                  >
                    {bill.settled ? "Settled" : bill.issuedOn ? "Not settled" : "Current bill"}
                  </Status>,
                ],
              }))}
            />
            <Pager
              length={billRows.length}
              page={billPage.page}
              update={(next) => update({ page: next })}
            />
          </Panel>
        </>
      ) : (
        <Panel title="Recorded payments">
          <Filters
            search={search}
            update={update}
            fields={[
              { key: "q", label: "Reference or company" },
              { key: "company", label: "Company", options: [...companies] },
              { key: "from", label: "From", type: "date" },
              { key: "until", label: "Through", type: "date" },
            ]}
          />
          <RecordTable
            label="Payments"
            columns={["Reference", "Company", "Bill", "Date", "Method", "Amount"]}
            rows={paymentPage.items.map((payment) => ({
              id: payment.id,
              cells: [
                payment.reference,
                companies.get(bills.get(payment.billId)?.companyId ?? ""),
                <Link to="/admin/billing/bills/$billId" params={{ billId: payment.billId }}>
                  {refLabel(payment.billId)}
                </Link>,
                formatDay(payment.day),
                payment.method,
                money(payment.amountMinor),
              ],
            }))}
          />
          <Pager
            length={paymentRows.length}
            page={paymentPage.page}
            update={(next) => update({ page: next })}
          />
        </Panel>
      )}
    </WorkspaceShell>
  );
}

export function AdminBillDetail({
  workspace,
  search,
  billId,
  payment = false,
}: Props & {
  billId: string;
  payment?: boolean;
}) {
  const { data, canEdit } = workspace;
  const navigate = useNavigate();
  const bill = data.bills.find((item) => item.id === billId);
  if (!bill) return null;
  const company = data.companies.find((item) => item.id === bill.companyId);
  const { billed, paid, balance } = getBillAmounts(data, bill);
  const canPay = canEdit && balance > 0;
  const lines = new Map(
    data.orders.flatMap((order) => order.lines.map((line) => [line.id, line] as const)),
  );
  const linesThroughToday = bill.lines.filter((line) => line.day <= data.asOf.day);
  const paymentRows = data.payments.filter(
    (item) => item.billId === bill.id && item.day <= data.asOf.day,
  );
  const changes = data.audit
    .filter((entry) => entry.record === bill.id && entry.action === "settlement")
    .reverse();
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={payment ? "Record payment" : `Bill ${refLabel(bill.id)}`}
        subtitle={`${company?.name ?? ""} · ${formatMonth(bill.month)}`}
        back={
          payment ? (
            <Link to="/admin/billing/bills/$billId" params={{ billId }} search={search}>
              Bill
            </Link>
          ) : (
            <Link to="/admin/billing" search={search}>
              Billing
            </Link>
          )
        }
        action={
          !payment &&
          canPay && (
            <Link
              className="admin-ops-link"
              to="/admin/billing/bills/$billId/payment"
              params={{ billId }}
              search={search}
            >
              Record payment
            </Link>
          )
        }
      />
      <Metrics
        items={[
          { label: "Billed", value: money(billed) },
          { label: "Paid", value: money(paid) },
          { label: "Balance", value: money(balance) },
          {
            label: "Bill status",
            value: bill.issuedOn ? (bill.settled ? "Settled" : "Not settled") : "Current bill",
          },
        ]}
      />
      {payment ? (
        <Panel title="Payment details">
          {canPay ? (
            <MutationForm
              submit="Record payment"
              onSaved={() =>
                navigate({ to: "/admin/billing/bills/$billId", params: { billId }, search })
              }
              fields={
                <>
                  <Field label="Amount (₹)">
                    <input
                      name="amount"
                      type="number"
                      min="0.01"
                      max={balance / 100}
                      step="0.01"
                      required
                    />
                  </Field>
                  <Field label="Payment date">
                    <input
                      name="day"
                      type="date"
                      min={`${bill.month}-01`}
                      max={data.asOf.day}
                      defaultValue={data.asOf.day}
                      required
                    />
                  </Field>
                  <Field label="Method">
                    <select name="method" required>
                      <option value="">Select method</option>
                      {adminPaymentMethods.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="External reference">
                    <input name="reference" maxLength={150} required />
                  </Field>
                </>
              }
              command={(form) => ({
                type: "payment",
                id: bill.id,
                amount: minor(form, "amount"),
                day: str(form, "day"),
                method: str(form, "method"),
                reference: str(form, "reference"),
              })}
            />
          ) : (
            <p className="admin-dashboard-empty">
              {balance <= 0
                ? "This bill has no outstanding balance."
                : "You have read-only access."}
            </p>
          )}
        </Panel>
      ) : (
        <>
          <Panel
            title="Billing account"
            action={
              <Link to="/admin/companies/$companyId" params={{ companyId: bill.companyId }}>
                Company profile
              </Link>
            }
          >
            <dl className="admin-profile-facts">
              <div>
                <dt>Billing address</dt>
                <dd>{bill.billingAddress}</dd>
              </div>
              <div>
                <dt>Dates</dt>
                <dd>
                  {bill.issuedOn
                    ? `Issued ${formatDay(bill.issuedOn)}${bill.dueOn ? ` · Due ${formatDay(bill.dueOn)}` : ""}`
                    : `Current bill through ${formatDay(data.asOf.day)}`}
                </dd>
              </div>
            </dl>
          </Panel>
          <Panel title="Accepted delivery lines">
            <RecordTable
              label="Bill lines"
              columns={[
                "Accepted date",
                "Product",
                "Quantity",
                "Agreed unit price",
                "Amount",
                "Order",
                "Delivery",
              ]}
              rows={linesThroughToday.map((line) => {
                const source = lines.get(line.orderLineId);
                return {
                  id: `${line.deliveryId}:${line.orderLineId}`,
                  cells: [
                    formatDay(line.day),
                    source?.productName,
                    `${line.quantity} ${source?.unit ?? ""}`,
                    money(source?.unitPriceMinor ?? 0),
                    money(line.amountMinor),
                    <Link to="/admin/orders/$orderId" params={{ orderId: line.orderId }}>
                      {refLabel(line.orderId)}
                    </Link>,
                    <Link
                      to="/admin/deliveries/$deliveryId"
                      params={{ deliveryId: line.deliveryId }}
                    >
                      {refLabel(line.deliveryId)}
                    </Link>,
                  ],
                };
              })}
            />
          </Panel>
          <Panel title="Payment records">
            <RecordTable
              label="Bill payments"
              columns={["Reference", "Date", "Method", "Staff", "Amount"]}
              rows={paymentRows.map((entry) => ({
                id: entry.id,
                cells: [
                  entry.reference,
                  formatDay(entry.day),
                  entry.method,
                  entry.actor,
                  money(entry.amountMinor),
                ],
              }))}
              empty="No payments recorded."
            />
          </Panel>
          {bill.month === data.previousMonth && canEdit && (
            <Panel title="Last month’s settlement flag">
              <MutationForm
                key={String(bill.settled)}
                submit="Save status"
                compact
                fields={
                  <>
                    <Field label="Settlement status">
                      <select name="settled" defaultValue={bill.settled ? "yes" : "no"}>
                        <option value="yes">Settled</option>
                        <option value="no">Not settled</option>
                      </select>
                    </Field>
                    <Field label="Note (optional)">
                      <input name="note" maxLength={500} />
                    </Field>
                  </>
                }
                command={(form) => ({
                  type: "settlement",
                  id: bill.id,
                  settled: str(form, "settled") === "yes",
                  note: str(form, "note"),
                })}
              />
            </Panel>
          )}
          <Panel title="Settlement history">
            <RecordTable
              label="Settlement history"
              columns={["Date", "Staff", "Change"]}
              rows={changes.map((entry) => ({
                id: entry.id,
                cells: [`${formatDay(entry.day)} ${entry.time}`, entry.actor, entry.note],
              }))}
              empty="No settlement changes recorded."
            />
          </Panel>
        </>
      )}
    </WorkspaceShell>
  );
}
