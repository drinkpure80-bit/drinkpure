import { Link } from "@tanstack/react-router";
import { stockBalances } from "@domain/admin-operations";
import type { AdminSearch } from "@/lib/admin-search";
import type { AdminWorkspace } from "@/lib/admin-workspace";
import type { ProductSlug } from "@/types";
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
  pageRecords,
  refLabel,
  str,
  withinDates,
} from "@/lib/admin-ui-format";
import { useListNavigation } from "./useAdminListNavigation";

const movementLabels = {
  receipt: "Receipt",
  count: "Physical count",
  damage: "Damaged stock",
  return: "Stock return",
  "empty-jar": "Empty jar returned",
  dispatched: "Dispatch",
  returned: "Delivery return",
  reserved: "Reservation",
};

export function AdminStock({
  workspace,
  search,
  view = "overview",
}: {
  workspace: AdminWorkspace;
  search: AdminSearch;
  view?: "overview" | "movements" | "adjust";
}) {
  const { data, canEdit } = workspace;
  const update = useListNavigation(search);
  const stock = stockBalances(data);
  const productNames = new Map(stock.map((product) => [product.id, product.name]));
  const products: [string, string][] = stock.map((product) => [product.id, product.name]);
  const low = stock.filter((item) => item.available <= item.reorderPoint);
  const balances = stock.filter(
    (item) =>
      matchesSearch([item.name], search.q) &&
      (!search.location || search.location === data.warehouse.id) &&
      (search.status !== "low" || low.includes(item)),
  );
  const emptyJars = data.adjustments.filter((item) => item.kind === "empty-jar");
  const adjustments = new Map(data.adjustments.map((adjustment) => [adjustment.id, adjustment]));
  const stops = new Map(data.deliveries.map((stop) => [stop.id, stop]));
  const movements = [
    ...data.stockMovements,
    ...emptyJars.map((entry) => ({
      ...entry,
      deliveryId: entry.id,
    })),
  ].map((movement, index) => {
    const adjustment = adjustments.get(movement.deliveryId);
    const stop = stops.get(movement.deliveryId);
    const event =
      movement.quantity < 0
        ? stop?.events.find((item) => item.status === "out-for-delivery")
        : stop?.events
            .slice()
            .reverse()
            .find((item) => item.kind === "reconcile" || item.status === "failed");
    return {
      id: `movement-${index}`,
      productId: movement.productId,
      day: movement.day,
      time: movement.time ?? event?.time ?? "",
      quantity: movement.quantity,
      kind:
        adjustment?.kind ??
        ((movement.quantity < 0 ? "dispatched" : "returned") as keyof typeof movementLabels),
      actor: movement.actor ?? event?.actor ?? "—",
      reason: movement.reason ?? event?.reason ?? "",
      source: stop ? (
        <Link to="/admin/deliveries/$deliveryId" params={{ deliveryId: stop.id }}>
          {refLabel(stop.id)}
        </Link>
      ) : (
        adjustment?.reference || refLabel(movement.deliveryId)
      ),
    };
  });
  const reservations = data.stockReservations.flatMap((record) => {
    const order = data.orders.find((item) =>
      item.lines.some((line) => line.id === record.orderLineId),
    );
    if (!order?.placedOn) return [];
    return [
      {
        id: record.orderLineId,
        productId: record.productId,
        day: order.placedOn,
        time: order.confirmedAt?.slice(-5) ?? "",
        quantity: record.quantity,
        kind: "reserved" as const,
        actor:
          data.audit.find(
            (item) => item.record === order.id && item.note === "Confirmed and reserved stock",
          )?.actor ?? "—",
        reason: "Units still committed",
        source: (
          <Link to="/admin/orders/$orderId" params={{ orderId: order.id }}>
            {refLabel(order.id)}
          </Link>
        ),
      },
    ];
  });
  const history = [...movements, ...reservations]
    .filter(
      (entry) =>
        (!search.product || entry.productId === search.product) &&
        (!search.status || search.status === entry.kind) &&
        withinDates(entry.day, search),
    )
    .sort((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`));
  const page = pageRecords(history, search);
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={
          view === "overview"
            ? "Stock"
            : view === "movements"
              ? "Stock movements"
              : "Receive or adjust stock"
        }
        subtitle={data.warehouse.name}
        back={view !== "overview" && <Link to="/admin/stock">Stock</Link>}
        action={
          view === "overview" && (
            <div className="admin-ops-panel-heading">
              <Link className="admin-ops-link" to="/admin/stock/movements">
                Movement log
              </Link>
              {canEdit && (
                <Link className="admin-ops-link" to="/admin/stock/adjust">
                  Receive or adjust
                </Link>
              )}
            </div>
          )
        }
      />
      {view === "overview" && (
        <>
          <Metrics
            items={[
              { label: "Products", value: stock.length },
              {
                label: "Low availability",
                value: (
                  <Link to="/admin/stock" search={{ status: "low" }}>
                    {low.length}
                  </Link>
                ),
              },
              {
                label: "Empty jars recorded",
                value: emptyJars.reduce((sum, item) => sum + item.quantity, 0),
                hint: "Tracked separately from filled stock",
              },
              { label: "Storage locations", value: 1, hint: data.warehouse.name },
            ]}
          />
          <Panel title="Warehouse balances">
            <Filters
              search={search}
              update={update}
              fields={[
                { key: "q", label: "Product" },
                {
                  key: "location",
                  label: "Storage",
                  options: [[data.warehouse.id, data.warehouse.name]],
                },
                { key: "status", label: "Availability", options: [["low", "Low stock"]] },
              ]}
            />
            <RecordTable
              label="Stock balances"
              columns={[
                "Product",
                "On hand",
                "Reserved",
                "Available",
                "In transit",
                "Reorder at",
                "History",
              ]}
              rows={balances.map((item) => ({
                id: item.id,
                cells: [
                  <>
                    {item.name}
                    <br />
                    <small>{item.unit}</small>
                  </>,
                  item.onHand,
                  item.reserved,
                  <Status state={item.available <= item.reorderPoint ? "failed" : "delivered"}>
                    {item.available}
                  </Status>,
                  item.transit,
                  item.reorderPoint,
                  <Link to="/admin/stock/movements" search={{ product: item.id }}>
                    Movements
                  </Link>,
                ],
              }))}
            />
          </Panel>
        </>
      )}
      {view === "movements" && (
        <Panel
          title="Movement log"
          action={canEdit && <Link to="/admin/stock/adjust">Receive or adjust</Link>}
        >
          <Filters
            search={search}
            update={update}
            fields={[
              { key: "product", label: "Product", options: products },
              { key: "status", label: "Type", options: Object.entries(movementLabels) },
              { key: "from", label: "From", type: "date" },
              { key: "until", label: "Through", type: "date" },
            ]}
          />
          <RecordTable
            label="Stock movements"
            columns={["Time (IST)", "Product", "Type", "Quantity", "Source", "Staff", "Reason"]}
            rows={page.items.map((entry) => ({
              id: entry.id,
              cells: [
                `${formatDay(entry.day)} ${entry.time}`,
                productNames.get(entry.productId),
                movementLabels[entry.kind],
                entry.kind === "reserved" || entry.quantity < 0
                  ? entry.quantity
                  : `+${entry.quantity}`,
                entry.source,
                entry.actor,
                entry.reason || "—",
              ],
            }))}
          />
          <Pager
            length={history.length}
            page={page.page}
            update={(next) => update({ page: next })}
          />
        </Panel>
      )}
      {view === "adjust" && (
        <Panel title={data.warehouse.name}>
          {canEdit && (
            <MutationForm
              submit="Record stock movement"
              success="Stock movement recorded."
              fields={
                <>
                  <Field label="Product">
                    <select name="product" required defaultValue={search.product ?? ""}>
                      <option value="" disabled>
                        Select a product
                      </option>
                      {products.map(([id, name]) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Movement type">
                    <select name="kind">
                      <option value="receipt">Receipt</option>
                      <option value="count">Physical count</option>
                      <option value="damage">Damage</option>
                      <option value="return">Sellable return</option>
                      <option value="empty-jar">Empty 20L jar return</option>
                    </select>
                  </Field>
                  <Field label="Quantity in selling units">
                    <input name="quantity" type="number" min="0" step="1" required />
                  </Field>
                  <Field label="Reference">
                    <input name="reference" maxLength={150} />
                  </Field>
                  <Field label="Reason" wide>
                    <textarea name="reason" required maxLength={500} />
                  </Field>
                  <p className="admin-dashboard-panel-note admin-ops-wide">
                    For a physical count, enter the total units counted.
                  </p>
                </>
              }
              command={(form) => ({
                type: "stock",
                productId: str(form, "product") as ProductSlug,
                kind: str(form, "kind") as "receipt" | "count" | "damage" | "return" | "empty-jar",
                quantity: Number(str(form, "quantity")),
                reason: str(form, "reason"),
                reference: str(form, "reference"),
              })}
            />
          )}
        </Panel>
      )}
    </WorkspaceShell>
  );
}
