import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminSearch } from "@/lib/admin-search";
import { getAdminWorkspace, type AdminWorkspace } from "@/lib/admin-workspace";
import { deliveryLabels } from "@domain/admin-dashboard-report";
import {
  deliveryException,
  deliveryStatus,
  inTransit,
  lineProgress,
} from "@domain/admin-operations";
import { Button } from "@/components/ui/DrinkPureUI";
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
import { formatDay, matchesSearch, pageRecords, refLabel, str } from "@/lib/admin-ui-format";
import { useListNavigation } from "./useAdminListNavigation";

function useLiveDeliveryData(initial: AdminWorkspace) {
  const fetch = useServerFn(getAdminWorkspace);
  const [latest, setLatest] = useState<AdminWorkspace>();
  const [stale, setStale] = useState(false);
  const [loading, setLoading] = useState(false);
  const active = useRef(false);
  const refresh = useCallback(async () => {
    if (active.current) return;
    active.current = true;
    setLoading(true);
    try {
      const updated = await fetch();
      if (!updated) return;
      setLatest(updated);
      setStale(false);
    } catch {
      setStale(true);
    } finally {
      active.current = false;
      setLoading(false);
    }
  }, [fetch]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [refresh]);
  return { workspace: latest ?? initial, stale, loading, refresh };
}

export function AdminDeliveries({
  initial,
  search,
}: {
  initial: AdminWorkspace;
  search: AdminSearch;
}) {
  const { workspace, stale, loading, refresh } = useLiveDeliveryData(initial);
  const { data } = workspace;
  const update = useListNavigation(search);
  const companies = new Map(data.companies.map(({ id, name }) => [id, name]));
  const locations = new Map(data.locations.map(({ id, name }) => [id, name]));
  const orders = new Map(data.orders.map((order) => [order.id, order]));
  const deliveries = [...data.deliveries].sort((a, b) =>
    `${b.day} ${b.windowStart}`.localeCompare(`${a.day} ${a.windowStart}`),
  );
  const todayStops = deliveries.filter((stop) => stop.day === data.asOf.day);
  const filtered = deliveries.filter((stop) => {
    const order = orders.get(stop.orderId);
    const issue = deliveryException(stop, data.asOf);
    const delayed = issue === "Past delivery window";
    const state = deliveryStatus(stop);
    const partial =
      state === "delivered" && stop.lines.some((line) => line.dispatched > line.accepted);
    return (
      (!search.day || search.day === stop.day) &&
      (!search.company || search.company === order?.companyId) &&
      (!search.assignee || search.assignee === stop.assignee) &&
      (!search.status ||
        (search.status === "delayed"
          ? delayed
          : search.status === "partial"
            ? partial
            : search.status === "exceptions"
              ? !!issue
              : search.status === state)) &&
      matchesSearch([stop.id, stop.orderId, companies.get(order?.companyId ?? "") ?? ""], search.q)
    );
  });
  const page = pageRecords(filtered, search);
  const assignees = [
    ...new Set([
      ...data.drivers,
      ...data.deliveries.flatMap((stop) => (stop.assignee ? [stop.assignee] : [])),
    ]),
  ];
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title="Live deliveries"
        subtitle={`Last updated ${formatDay(data.asOf.day)} at ${data.asOf.time} IST`}
        action={
          <Button onClick={() => void refresh()} disabled={loading} size="sm" variant="outline">
            {loading ? "Refreshing…" : "Refresh"}
          </Button>
        }
      />
      {stale && (
        <p className="admin-dashboard-error" role="alert">
          Updates are temporarily unavailable. Showing the last confirmed delivery records.
        </p>
      )}
      <Metrics
        items={[
          {
            label: "Stops today",
            value: (
              <Link to="/admin/deliveries" search={{ day: data.asOf.day }}>
                {todayStops.length}
              </Link>
            ),
          },
          {
            label: "Out for delivery",
            value: todayStops.filter((stop) => deliveryStatus(stop) === "out-for-delivery").length,
          },
          {
            label: "Delivered today",
            value: todayStops.filter((stop) => deliveryStatus(stop) === "delivered").length,
          },
          {
            label: "Delayed stops",
            value: deliveries.filter(
              (stop) => deliveryException(stop, data.asOf) === "Past delivery window",
            ).length,
          },
        ]}
      />
      <Panel
        title="Dispatch board"
        action={workspace.canEdit && <Link to="/admin/deliveries/new">Prepare delivery</Link>}
      >
        <Filters
          search={search}
          update={update}
          fields={[
            { key: "q", label: "Delivery, order or company" },
            { key: "day", label: "Delivery date", type: "date" },
            {
              key: "status",
              label: "Status",
              options: [
                ["exceptions", "Exceptions"],
                ["delayed", "Delayed"],
                ["partial", "Partially delivered"],
                ...Object.entries(deliveryLabels),
              ],
            },
            { key: "company", label: "Company", options: [...companies] },
            { key: "assignee", label: "Assignee", options: assignees.map((name) => [name, name]) },
          ]}
        />
        <RecordTable
          label="Dispatch board"
          columns={[
            "Delivery",
            "Company and office",
            "Window (IST)",
            "Assignee",
            "Status",
            "Last update",
          ]}
          rows={page.items.map((stop) => {
            const order = orders.get(stop.orderId);
            const last = stop.events.at(-1);
            const state = deliveryStatus(stop);
            const partial =
              state === "delivered" && stop.lines.some((line) => line.accepted < line.dispatched);
            const issue = deliveryException(stop, data.asOf);
            const delayed = issue === "Past delivery window";
            return {
              id: stop.id,
              cells: [
                <Link
                  to="/admin/deliveries/$deliveryId"
                  params={{ deliveryId: stop.id }}
                  search={search}
                >
                  {refLabel(stop.id)}
                </Link>,
                <>
                  {companies.get(order?.companyId ?? "")}
                  <br />
                  <small>{locations.get(order?.locationId ?? "")}</small>
                </>,
                <>
                  {formatDay(stop.day)}
                  <br />
                  {stop.windowStart}–{stop.windowEnd}
                </>,
                stop.assignee ?? "Unassigned",
                <>
                  <Status state={delayed ? "failed" : partial ? "partial" : state}>
                    {partial ? "Partially delivered" : deliveryLabels[state]}
                  </Status>
                  {delayed && <small className="block">Past delivery window</small>}
                </>,
                last ? `${formatDay(last.day)} ${last.time}` : "—",
              ],
            };
          })}
        />
        <Pager
          length={filtered.length}
          page={page.page}
          update={(next) => update({ page: next })}
        />
      </Panel>
    </WorkspaceShell>
  );
}

function WindowFields({
  data,
  stop,
}: {
  data: AdminWorkspace["data"];
  stop?: AdminWorkspace["data"]["deliveries"][number];
}) {
  return (
    <>
      <Field label="Delivery date">
        <input
          type="date"
          name="day"
          min={data.asOf.day}
          defaultValue={stop && stop.day > data.asOf.day ? stop.day : data.asOf.day}
          required
        />
      </Field>
      <Field label="Window starts (IST)">
        <input type="time" name="start" defaultValue={stop?.windowStart} required />
      </Field>
      <Field label="Window ends (IST)">
        <input type="time" name="end" defaultValue={stop?.windowEnd} required />
      </Field>
      <Field label="Assigned to">
        <select name="assignee" defaultValue={stop?.assignee ?? ""} required>
          <option value="" disabled>
            Choose a driver
          </option>
          {[...new Set([...data.drivers, ...(stop?.assignee ? [stop.assignee] : [])])].map(
            (driver) => (
              <option key={driver}>{driver}</option>
            ),
          )}
        </select>
      </Field>
    </>
  );
}

export function AdminPrepareDelivery({
  workspace,
  search,
}: {
  workspace: AdminWorkspace;
  search: AdminSearch;
}) {
  const { data, canEdit } = workspace;
  const eligible = data.orders.filter(
    (order) =>
      order.placedOn && order.lines.some((line) => lineProgress(data, line).unassigned > 0),
  );
  const [orderId, setOrderId] = useState(search.q ?? "");
  const selected = eligible.find((item) => item.id === orderId);
  const navigate = useNavigate();
  const companies = new Map(data.companies.map(({ id, name }) => [id, name]));
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title="Prepare delivery"
        back={
          search.q ? (
            <Link to="/admin/orders/$orderId" params={{ orderId: search.q }}>
              Order
            </Link>
          ) : (
            <Link to="/admin/deliveries">Live deliveries</Link>
          )
        }
      />
      <Panel title="Confirmed order">
        {canEdit && (
          <div className="admin-ops-stack">
            <Field label="Order">
              <select
                value={selected?.id ?? ""}
                onChange={(event) => setOrderId(event.target.value)}
              >
                <option value="">Select an order</option>
                {eligible.map((order) => (
                  <option key={order.id} value={order.id}>
                    {refLabel(order.id)} · {companies.get(order.companyId)} ·{" "}
                    {formatDay(order.requestedOn)}
                  </option>
                ))}
              </select>
            </Field>
            {selected && (
              <MutationForm
                key={selected.id}
                submit="Schedule delivery"
                onSaved={(record) =>
                  navigate({ to: "/admin/deliveries/$deliveryId", params: { deliveryId: record } })
                }
                fields={
                  <>
                    <WindowFields data={data} />
                    <div className="admin-ops-wide">
                      {selected.lines.map((line) => {
                        const { unassigned } = lineProgress(data, line);
                        return (
                          <div className="admin-ops-product-line" key={line.id}>
                            <p>
                              {line.productName}
                              <br />
                              <small>
                                {unassigned} unassigned · {line.unit}
                              </small>
                            </p>
                            <Field label="Units to ship">
                              <input
                                type="number"
                                name={line.id}
                                min="0"
                                max={unassigned}
                                step="1"
                                defaultValue={unassigned}
                                required
                              />
                            </Field>
                          </div>
                        );
                      })}
                    </div>
                  </>
                }
                command={(form) => ({
                  type: "schedule",
                  orderId: selected.id,
                  day: str(form, "day"),
                  start: str(form, "start"),
                  end: str(form, "end"),
                  assignee: str(form, "assignee"),
                  lines: selected.lines.map((line) => ({
                    id: line.id,
                    quantity: Number(str(form, line.id)),
                  })),
                })}
              />
            )}
          </div>
        )}
      </Panel>
    </WorkspaceShell>
  );
}

export function AdminDeliveryDetail({
  workspace,
  deliveryId,
  search,
  reconciliation = false,
}: {
  workspace: AdminWorkspace;
  deliveryId: string;
  search: AdminSearch;
  reconciliation?: boolean;
}) {
  const { data, canEdit } = workspace;
  const stop = data.deliveries.find((item) => item.id === deliveryId);
  const order = data.orders.find((item) => item.id === stop?.orderId);
  if (!stop || !order) return null;
  const office = data.locations.find((item) => item.id === order.locationId);
  const company = data.companies.find((item) => item.id === order.companyId);
  const state = deliveryStatus(stop);
  const unresolved = stop.lines.some((line) => inTransit(line) > 0);
  const canReconcile = canEdit && unresolved && (state === "delivered" || state === "failed");
  const lineName = (id: string) => order.lines.find((line) => line.id === id)?.productName ?? id;
  const bills = data.bills.filter((bill) => bill.lines.some((line) => line.deliveryId === stop.id));
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={`${reconciliation ? "Reconcile" : "Delivery"} ${refLabel(stop.id)}`}
        subtitle={company?.name}
        back={
          reconciliation ? (
            <Link to="/admin/deliveries/$deliveryId" params={{ deliveryId }}>
              Delivery
            </Link>
          ) : (
            <Link to="/admin/deliveries" search={search}>
              Live deliveries
            </Link>
          )
        }
        action={<Status state={state}>{deliveryLabels[state]}</Status>}
      />
      <Panel
        title="Stop details"
        action={
          <Link to="/admin/orders/$orderId" params={{ orderId: order.id }}>
            Order {refLabel(order.id)}
          </Link>
        }
      >
        <dl className="admin-profile-facts">
          <div>
            <dt>Delivery address</dt>
            <dd>{order.address || office?.address}</dd>
          </div>
          <div>
            <dt>Window (IST)</dt>
            <dd>
              {formatDay(stop.day)} · {stop.windowStart}–{stop.windowEnd}
            </dd>
          </div>
          <div>
            <dt>Assigned to</dt>
            <dd>{stop.assignee ?? "Unassigned"}</dd>
          </div>
          {office?.instructions && (
            <div>
              <dt>Delivery instructions</dt>
              <dd>{office.instructions}</dd>
            </div>
          )}
          {bills.map((bill) => (
            <div key={bill.id}>
              <dt>Bill</dt>
              <dd>
                <Link to="/admin/billing/bills/$billId" params={{ billId: bill.id }}>
                  {refLabel(bill.id)}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel
        title="Delivery quantities"
        action={
          !reconciliation &&
          canReconcile && (
            <Link to="/admin/deliveries/$deliveryId/reconcile" params={{ deliveryId }}>
              Reconcile stock
            </Link>
          )
        }
      >
        <RecordTable
          label="Delivery quantities"
          columns={[
            "Product",
            "Planned",
            "Dispatched",
            "Accepted",
            "Returned",
            "Damaged",
            "Unresolved",
          ]}
          rows={stop.lines.map((line) => ({
            id: line.orderLineId,
            cells: [
              lineName(line.orderLineId),
              line.planned ?? line.dispatched,
              line.dispatched,
              line.accepted,
              line.returned,
              line.damaged ?? 0,
              inTransit(line),
            ],
          }))}
        />
      </Panel>
      {reconciliation && canReconcile && (
        <Panel title="Record physical outcomes">
          <MutationForm
            submit="Save reconciliation"
            fields={
              <>
                <div className="admin-ops-wide">
                  {stop.lines.map((line) => (
                    <div className="admin-ops-product-line" key={line.orderLineId}>
                      <p>
                        {lineName(line.orderLineId)}
                        <br />
                        <small>{inTransit(line)} unresolved</small>
                      </p>
                      <Field label="Sellable returned">
                        <input
                          name={`return-${line.orderLineId}`}
                          type="number"
                          min="0"
                          step="1"
                          max={inTransit(line)}
                          defaultValue="0"
                          required
                        />
                      </Field>
                      <Field label="Damaged">
                        <input
                          name={`damage-${line.orderLineId}`}
                          type="number"
                          min="0"
                          step="1"
                          max={inTransit(line)}
                          defaultValue="0"
                          required
                        />
                      </Field>
                    </div>
                  ))}
                </div>
                <Field label="Reason" wide>
                  <textarea name="reason" required maxLength={500} />
                </Field>
              </>
            }
            command={(form) => ({
              type: "reconcile",
              id: stop.id,
              reason: str(form, "reason"),
              lines: stop.lines.map((line) => ({
                id: line.orderLineId,
                returned: Number(str(form, `return-${line.orderLineId}`)),
                damaged: Number(str(form, `damage-${line.orderLineId}`)),
              })),
            })}
          />
        </Panel>
      )}
      {reconciliation && !canReconcile && (
        <p className="admin-dashboard-panel-note">
          This stop has no units available for reconciliation.
        </p>
      )}
      {!reconciliation && canEdit && state === "scheduled" && (
        <>
          <Panel title="Dispatch">
            {stop.day <= data.asOf.day ? (
              <MutationForm
                submit="Dispatch stop"
                compact
                command={() => ({ type: "dispatch", id: stop.id })}
              />
            ) : (
              <p className="admin-dashboard-panel-note">
                Dispatch becomes available on {formatDay(stop.day)}.
              </p>
            )}
          </Panel>
          <Panel title="Reschedule or reassign">
            <MutationForm
              key={`${stop.day}:${stop.windowStart}:${stop.windowEnd}:${stop.assignee}`}
              submit="Save delivery window"
              fields={
                <>
                  <WindowFields data={data} stop={stop} />
                  <Field label="Reason" wide>
                    <input name="reason" required maxLength={500} />
                  </Field>
                </>
              }
              command={(form) => ({
                type: "reschedule",
                id: stop.id,
                day: str(form, "day"),
                start: str(form, "start"),
                end: str(form, "end"),
                assignee: str(form, "assignee"),
                reason: str(form, "reason"),
              })}
            />
          </Panel>
          <Panel title="Cancel scheduled stop">
            <MutationForm
              submit="Cancel stop"
              compact
              fields={
                <Field label="Reason">
                  <input name="reason" maxLength={500} required />
                </Field>
              }
              command={(form) => ({
                type: "cancel-stop",
                id: stop.id,
                reason: str(form, "reason"),
              })}
            />
          </Panel>
        </>
      )}
      {!reconciliation && canEdit && state === "out-for-delivery" && (
        <>
          <Panel title="Record accepted quantities">
            <MutationForm
              submit="Complete delivery"
              fields={
                <div className="admin-ops-wide">
                  {stop.lines.map((line) => (
                    <div className="admin-ops-product-line" key={line.orderLineId}>
                      <p>{lineName(line.orderLineId)}</p>
                      <Field label="Accepted units">
                        <input
                          name={line.orderLineId}
                          type="number"
                          min="0"
                          max={inTransit(line)}
                          step="1"
                          defaultValue={inTransit(line)}
                          required
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              }
              command={(form) => ({
                type: "complete",
                id: stop.id,
                lines: stop.lines.map((line) => ({
                  id: line.orderLineId,
                  accepted: Number(str(form, line.orderLineId)),
                })),
              })}
            />
          </Panel>
          <Panel title="Mark failed">
            <MutationForm
              submit="Mark failed"
              fields={
                <Field label="Reason" wide>
                  <textarea name="reason" required maxLength={500} />
                </Field>
              }
              command={(form) => ({ type: "fail-stop", id: stop.id, reason: str(form, "reason") })}
            />
          </Panel>
        </>
      )}
      <Panel title="Delivery timeline">
        <RecordTable
          label="Delivery timeline"
          columns={["Time (IST)", "Status", "Event", "Staff", "Notes"]}
          rows={[...stop.events].reverse().map((event, index) => ({
            id: `${stop.id}-${index}`,
            cells: [
              `${formatDay(event.day)} ${event.time}`,
              <Status state={event.status}>{deliveryLabels[event.status]}</Status>,
              event.kind?.replaceAll("-", " ") ?? "Status update",
              event.actor ?? "—",
              event.reason ?? "—",
            ],
          }))}
        />
      </Panel>
    </WorkspaceShell>
  );
}
