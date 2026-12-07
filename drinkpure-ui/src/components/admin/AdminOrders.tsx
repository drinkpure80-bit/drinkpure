import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  lineProgress,
  orderLabels,
  orderAttention,
  orderState,
  stockBalances,
  deliveryStatus,
} from "@domain/admin-operations";
import { deliveryLabels } from "@domain/admin-dashboard-report";
import { countOrderBottles } from "@domain/admin-monthly-totals";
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
  matchesSearch,
  minor,
  money,
  pageRecords,
  refLabel,
  str,
} from "@/lib/admin-ui-format";
import { useListNavigation } from "./useAdminListNavigation";

export function AdminOrders({
  workspace,
  search,
}: {
  workspace: AdminWorkspace;
  search: AdminSearch;
}) {
  const { data, canEdit } = workspace;
  const update = useListNavigation(search);
  const companyNames = new Map(data.companies.map(({ id, name }) => [id, name]));
  const locationNames = new Map(data.locations.map(({ id, name }) => [id, name]));
  const products = new Map(data.products.map((product) => [product.id, product]));
  const scope = data.orders
    .filter(
      (order) =>
        (!search.company || order.companyId === search.company) &&
        (!search.month || order.placedOn?.startsWith(search.month)) &&
        (!search.day || order.requestedOn === search.day) &&
        matchesSearch(
          [
            order.id,
            companyNames.get(order.companyId) ?? "",
            locationNames.get(order.locationId) ?? "",
          ],
          search.q,
        ),
    )
    .map((order) => ({ order, state: orderState(data, order) }));
  const orders = scope
    .filter(
      ({ order, state }) =>
        !search.status ||
        (search.status === "open"
          ? state === "confirmed" || state === "fulfilling"
          : search.status === "attention"
            ? !!orderAttention(data, order)
            : state === search.status),
    )
    .sort(
      (a, b) =>
        (b.order.placementDay ?? "").localeCompare(a.order.placementDay ?? "") ||
        b.order.id.localeCompare(a.order.id, undefined, { numeric: true }),
    );
  const page = pageRecords(orders, search);
  const bottles = orders.reduce(
    (total, { order }) => total + (order.placedOn ? countOrderBottles(order, products) : 0),
    0,
  );
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title="Orders"
        subtitle="Order placement and fulfilment"
        action={
          canEdit && (
            <Link
              className="admin-ops-link"
              to="/admin/orders/new"
              search={{ company: search.company }}
            >
              New order
            </Link>
          )
        }
      />
      <Metrics
        items={[
          { label: "Matching orders", value: orders.length },
          { label: "Bottles ordered", value: bottles.toLocaleString("en-IN") },
          {
            label: "Awaiting fulfilment",
            value: orders.filter(
              ({ order, state }) => state === "confirmed" || state === "fulfilling",
            ).length,
          },
          { label: "Completed", value: orders.filter(({ state }) => state === "completed").length },
        ]}
      />
      <Panel title="Order list">
        <Filters
          search={search}
          update={update}
          fields={[
            { key: "q", label: "Order or company" },
            { key: "company", label: "Company", options: [...companyNames] },
            { key: "month", label: "Placement month", type: "month" },
            { key: "day", label: "Requested delivery", type: "date" },
            {
              key: "status",
              label: "Status",
              options: [
                ["attention", "Needs attention"],
                ["open", "Awaiting fulfilment"],
                ...Object.entries(orderLabels),
              ],
            },
          ]}
        />
        <RecordTable
          label="Orders"
          columns={[
            "Order",
            "Company",
            "Office",
            "Placed",
            "Requested delivery",
            "Order lines",
            "Status",
          ]}
          rows={page.items.map(({ order, state }) => ({
            id: order.id,
            cells: [
              <Link
                to="/admin/orders/$orderId"
                params={{ orderId: order.id }}
                search={search}
                className="admin-ops-record-ref"
              >
                {refLabel(order.id)}
              </Link>,
              <Link to="/admin/companies/$companyId" params={{ companyId: order.companyId }}>
                {companyNames.get(order.companyId)}
              </Link>,
              locationNames.get(order.locationId),
              order.placedOn ? formatDay(order.placedOn) : "Draft",
              formatDay(order.requestedOn),
              order.lines.map((line) => {
                const product = products.get(line.productId);
                return (
                  <div key={line.id}>
                    {line.quantity} × {line.productName ?? product?.name}
                  </div>
                );
              }),
              <Status state={state === "completed" ? "delivered" : state}>
                {orderLabels[state]}
              </Status>,
            ],
          }))}
        />
        <Pager length={orders.length} page={page.page} update={(next) => update({ page: next })} />
      </Panel>
    </WorkspaceShell>
  );
}

export function OrderEditor({
  workspace,
  companyId,
  order,
}: {
  workspace: AdminWorkspace;
  companyId?: string | undefined;
  order?: AdminWorkspace["data"]["orders"][number];
}) {
  const { data, canEdit } = workspace;
  const navigate = useNavigate();
  const [selected, setSelected] = useState(order?.companyId ?? companyId ?? "");
  const balances = stockBalances(data);
  const [estimate, setEstimate] = useState(
    order?.lines.reduce((sum, line) => sum + line.quantity * line.unitPriceMinor, 0) ?? 0,
  );
  const availableCompanies = data.companies.filter((company) => !company.archived);
  const offices = data.locations.filter(
    (office) => office.companyId === selected && !office.archived,
  );
  return (
    <Panel title={order ? "Edit draft" : "Order information"}>
      {canEdit && (
        <MutationForm
          submit="Save or confirm order"
          onChange={(event: FormEvent<HTMLFormElement>) => {
            const values = new FormData(event.currentTarget);
            setEstimate(
              balances.reduce(
                (sum, product) =>
                  sum +
                  Number(str(values, `quantity-${product.id}`)) *
                    minor(values, `price-${product.id}`),
                0,
              ),
            );
          }}
          onSaved={(record) =>
            navigate({ to: "/admin/orders/$orderId", params: { orderId: record } })
          }
          fields={
            <>
              <Field label="Company">
                <select
                  name="company"
                  required
                  value={selected}
                  onChange={(event) => setSelected(event.target.value)}
                >
                  <option value="" disabled>
                    Select a company
                  </option>
                  {availableCompanies.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Delivery office">
                <select
                  key={selected}
                  name="location"
                  required
                  defaultValue={selected === order?.companyId ? order.locationId : ""}
                >
                  <option value="" disabled>
                    Select an office
                  </option>
                  {offices.map(({ id, name, address }) => (
                    <option key={id} value={id}>
                      {name} · {address}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Date placed">
                <input
                  name="placed"
                  type="date"
                  required
                  max={data.asOf.day}
                  defaultValue={order?.placementDay ?? data.asOf.day}
                />
              </Field>
              <Field label="Requested delivery">
                <input
                  name="requested"
                  type="date"
                  required
                  defaultValue={order?.requestedOn ?? data.asOf.day}
                />
              </Field>
              <div className="admin-ops-wide">
                <h3>Products</h3>
                {balances.map((product) => {
                  const line = order?.lines.find((entry) => entry.productId === product.id);
                  return (
                    <div className="admin-ops-product-line" key={product.id}>
                      <p>
                        {product.name}
                        <br />
                        <small>
                          {product.available} available · {product.unit}
                        </small>
                      </p>
                      <Field label={`Quantity · ${product.unit}`}>
                        <input
                          aria-label={`Quantity for ${product.name}`}
                          name={`quantity-${product.id}`}
                          type="number"
                          min="0"
                          step="1"
                          defaultValue={line?.quantity ?? 0}
                        />
                      </Field>
                      <Field label="Unit price (₹)">
                        <input
                          aria-label={`Price for ${product.name}`}
                          name={`price-${product.id}`}
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          defaultValue={(line?.unitPriceMinor ?? product.priceMinor) / 100}
                        />
                      </Field>
                    </div>
                  );
                })}
              </div>
              <p className="admin-dashboard-panel-note admin-ops-wide">
                Order value <strong>{money(estimate)}</strong>
              </p>
              <Field label="Save as">
                <select name="mode" defaultValue="draft">
                  <option value="draft">Draft</option>
                  <option value="confirm">Confirmed order</option>
                </select>
              </Field>
            </>
          }
          command={(form) => ({
            type: "order",
            id: order?.id,
            companyId: str(form, "company"),
            locationId: str(form, "location"),
            placedOn: str(form, "placed"),
            requestedOn: str(form, "requested"),
            confirm: str(form, "mode") === "confirm",
            lines: balances
              .map((product) => ({
                productId: product.id,
                quantity: Number(str(form, `quantity-${product.id}`)),
                unitPriceMinor: minor(form, `price-${product.id}`),
              }))
              .filter(({ quantity }) => quantity > 0),
          })}
        />
      )}
    </Panel>
  );
}

export function AdminNewOrder({
  workspace,
  search,
}: {
  workspace: AdminWorkspace;
  search: AdminSearch;
}) {
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title="New order"
        back={
          <Link to="/admin/orders" search={search}>
            Orders
          </Link>
        }
      />
      <OrderEditor workspace={workspace} companyId={search.company} />
    </WorkspaceShell>
  );
}

export function AdminOrderDetail({
  workspace,
  orderId,
  search,
}: {
  workspace: AdminWorkspace;
  orderId: string;
  search: AdminSearch;
}) {
  const { data, canEdit } = workspace;
  const order = data.orders.find(({ id }) => id === orderId);
  if (!order) return null;
  const customer = data.companies.find(({ id }) => id === order.companyId);
  const office = data.locations.find(({ id }) => id === order.locationId);
  const state = orderState(data, order);
  const products = new Map(data.products.map((product) => [product.id, product]));
  const lines = order.lines.map((line) => ({ ...line, ...lineProgress(data, line) }));
  const stops = data.deliveries.filter((stop) => stop.orderId === order.id);
  const bills = data.bills.filter((bill) => bill.lines.some((line) => line.orderId === order.id));
  const canSchedule = canEdit && !!order.placedOn && lines.some((line) => line.unassigned > 0);
  const canClose =
    canEdit &&
    !!order.placedOn &&
    lines.some((line) => line.open > 0) &&
    lines.every((line) => !line.planned && !line.transit);
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={`Order ${refLabel(order.id)}`}
        subtitle={customer?.name}
        back={
          <Link to="/admin/orders" search={search}>
            Orders
          </Link>
        }
        action={<Status state={state}>{orderLabels[state]}</Status>}
      />
      <Metrics
        items={[
          {
            label: "Ordered value",
            value: money(lines.reduce((sum, line) => sum + line.quantity * line.unitPriceMinor, 0)),
          },
          {
            label: "Bottles ordered",
            value: order.placedOn ? countOrderBottles(order, products) : 0,
          },
          { label: "Date placed", value: order.placedOn ? formatDay(order.placedOn) : "Draft" },
          { label: "Requested delivery", value: formatDay(order.requestedOn) },
        ]}
      />
      <Panel
        title="Confirmed address"
        action={
          <Link to="/admin/companies/$companyId" params={{ companyId: order.companyId }}>
            Company profile
          </Link>
        }
      >
        <p>
          {office?.name} · {order.address || office?.address}
        </p>
        {order.closeReason && (
          <p className="admin-dashboard-panel-note">Remainder closed · {order.closeReason}</p>
        )}
      </Panel>
      {!order.placedOn && (
        <OrderEditor key={JSON.stringify(order.lines)} workspace={workspace} order={order} />
      )}
      <Panel title="Order lines">
        <RecordTable
          label="Order quantities"
          columns={[
            "Product",
            "Ordered",
            "Unit price",
            "Accepted",
            "In transit",
            "Reserved",
            "Closed",
          ]}
          rows={lines.map((line) => ({
            id: line.id,
            cells: [
              line.productName ?? products.get(line.productId)?.name,
              `${line.quantity} ${line.unit ?? ""}`,
              money(line.unitPriceMinor),
              line.accepted,
              line.transit,
              line.open - line.transit,
              line.cancelled ?? 0,
            ],
          }))}
        />
      </Panel>
      <Panel
        title="Delivery stops"
        action={
          canSchedule && (
            <Link to="/admin/deliveries/new" search={{ q: order.id }}>
              Prepare delivery
            </Link>
          )
        }
      >
        <RecordTable
          label="Order deliveries"
          columns={["Delivery", "Window", "Assignee", "Status"]}
          rows={stops.map((item) => ({
            id: item.id,
            cells: [
              <Link to="/admin/deliveries/$deliveryId" params={{ deliveryId: item.id }}>
                {refLabel(item.id)}
              </Link>,
              `${formatDay(item.day)} · ${item.windowStart}–${item.windowEnd}`,
              item.assignee ?? "Unassigned",
              deliveryLabels[deliveryStatus(item)],
            ],
          }))}
          empty="No deliveries prepared."
        />
      </Panel>
      <Panel title="Linked bills">
        {bills.length ? (
          <ul>
            {bills.map((bill) => (
              <li key={bill.id}>
                <Link to="/admin/billing/bills/$billId" params={{ billId: bill.id }}>
                  {refLabel(bill.id)}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-dashboard-empty">No billable deliveries yet.</p>
        )}
      </Panel>
      {canClose && (
        <Panel title="Close the undispatched remainder">
          <MutationForm
            submit="Close remainder"
            fields={
              <Field label="Reason" wide>
                <textarea name="reason" required maxLength={500} />
              </Field>
            }
            command={(form) => ({ type: "close-order", id: order.id, reason: str(form, "reason") })}
          />
        </Panel>
      )}
      <Panel title="Order activity">
        <RecordTable
          label="Order activity"
          columns={["Date", "Staff", "Activity"]}
          rows={data.audit
            .filter((entry) => entry.record === order.id)
            .reverse()
            .map((entry) => ({
              id: entry.id,
              cells: [
                `${formatDay(entry.day)} ${entry.time}`,
                entry.actor,
                entry.note || entry.action,
              ],
            }))}
          empty="No staff changes recorded for this order."
        />
      </Panel>
    </WorkspaceShell>
  );
}
