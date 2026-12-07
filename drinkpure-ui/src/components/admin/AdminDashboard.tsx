import { Link } from "@tanstack/react-router";
import { refLabel } from "@/lib/admin-ui-format";
import { Activity, CircleDollarSign, Droplets, Package, RefreshCw, Truck } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  AdminDashboardInsights,
  AdminLatestOrders,
} from "@/components/admin/AdminDashboardInsights";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/DrinkPureUI";
import type { StaffRole } from "@domain/accounts";
import type { AdminDashboardReport } from "@domain/admin-dashboard-report";
import { formatCurrency } from "@/lib/formatCurrency";

const numberFormat = new Intl.NumberFormat("en-IN");
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDay(day: string) {
  return dateFormat.format(new Date(`${day}T00:00:00Z`));
}

function money(minor: number) {
  return formatCurrency(minor / 100, 2);
}

function DashboardPanel({
  id,
  title,
  children,
  action,
}: {
  id?: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section id={id} className="admin-dashboard-panel">
      <div className="admin-ops-panel-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

interface DashboardProps {
  initialReport: AdminDashboardReport & { actor: string; role: StaffRole };
  onChangeCompany: (companyId?: string) => void;
  onRefresh: () => Promise<AdminDashboardReport>;
}

export function AdminDashboard({ initialReport, onChangeCompany, onRefresh }: DashboardProps) {
  const [refreshedReport, setRefreshedReport] = useState<AdminDashboardReport | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const report = refreshedReport ?? initialReport;
  const company = report.selectedCompanyId;
  const month = report.asOf.day.slice(0, 7);

  const metrics = [
    {
      title: "Bottles ordered",
      value: numberFormat.format(report.bottlesOrdered),
      hint: "This month by order date",
      icon: Droplets,
      target: "/admin/orders",
      search: { company, month },
    },
    {
      title: "Billed as of today",
      value: money(report.billedMinor),
      hint: "This month’s accepted deliveries",
      icon: CircleDollarSign,
      target: "/admin/billing",
      search: { company, month },
    },
    {
      title: "Deliveries today",
      value: numberFormat.format(report.today.length),
      hint: `${report.exceptions.length} delivery exceptions`,
      icon: Truck,
      target: "/admin/deliveries",
      search: { company, day: report.asOf.day },
    },
    {
      title: "Low stock",
      value: numberFormat.format(report.lowStock.length),
      hint: "Products at or below reorder level",
      icon: Package,
      target: "/admin/stock",
      search: { status: "low" },
    },
  ] as const;

  async function refresh() {
    setRefreshing(true);
    setRefreshError(false);
    try {
      setRefreshedReport(await onRefresh());
    } catch {
      setRefreshError(true);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <AdminShell actor={initialReport.actor} role={initialReport.role}>
      <header className="admin-dashboard-heading">
        <div>
          <p className="admin-dashboard-date">{formatDay(report.asOf.day)}</p>
          <h1>Dashboard</h1>
        </div>
        <div className="admin-dashboard-controls">
          <label>
            <span className="sr-only">Filter by company</span>
            <select
              value={report.selectedCompanyId ?? ""}
              onChange={(event) => onChangeCompany(event.target.value || undefined)}
            >
              <option value="">All companies</option>
              {report.companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={refreshing}
            className="rounded-full"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            {refreshing ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </header>
      {refreshError && (
        <p role="status" className="admin-dashboard-error">
          Refresh failed. Showing the last available snapshot.
        </p>
      )}

      <div className="admin-dashboard-metrics">
        {metrics.map(({ title, value, hint, icon: Icon, target, search }) => (
          <Link key={title} to={target} search={search} className="admin-dashboard-metric">
            <span className="admin-dashboard-metric-icon">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span>{title}</span>
            <strong>{value}</strong>
            <small>{hint}</small>
          </Link>
        ))}
      </div>

      <AdminDashboardInsights trend={report.volumeTrend} topProducts={report.topProducts} />
      <AdminLatestOrders orders={report.latestOrders} />

      <div className="admin-dashboard-primary-grid">
        <DashboardPanel
          id="admin-deliveries-overview"
          title="Today’s deliveries"
          action={
            <Link
              className="admin-ops-link"
              to="/admin/deliveries"
              search={{ company, status: "exceptions" }}
            >
              View exceptions
            </Link>
          }
        >
          <p className="admin-dashboard-panel-note">Updated {report.asOf.time} IST</p>
          <ul className="admin-dashboard-statuses" aria-label="Delivery status counts">
            {report.deliveriesByStatus.map(({ status, label, count }) => (
              <li key={status} data-status={status}>
                <Link to="/admin/deliveries" search={{ company, day: report.asOf.day, status }}>
                  <strong>{count}</strong> <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
          {report.today.length > 0 ? (
            <div
              className="admin-dashboard-table-window"
              role="region"
              aria-label="Today’s delivery records"
              tabIndex={0}
            >
              <table className="admin-dashboard-table">
                <thead>
                  <tr>
                    <th scope="col">Company / Office</th>
                    <th scope="col">Window</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.today.map((delivery) => (
                    <tr key={delivery.id}>
                      <th scope="row">
                        <Link
                          className="admin-ops-link"
                          to="/admin/deliveries/$deliveryId"
                          params={{ deliveryId: delivery.id }}
                        >
                          {delivery.company}
                        </Link>
                        <span>{delivery.location}</span>
                      </th>
                      <td>
                        {delivery.windowStart}–{delivery.windowEnd}
                      </td>
                      <td>
                        <span className="admin-dashboard-status" data-status={delivery.status}>
                          {delivery.label}
                        </span>
                        {delivery.exception && (
                          <span className="admin-dashboard-exception">{delivery.exception}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="admin-dashboard-empty">
              No deliveries scheduled today for this selection.
            </p>
          )}
        </DashboardPanel>

        <DashboardPanel
          id="admin-billing-overview"
          title="Billing snapshot"
          action={
            <Link className="admin-ops-link" to="/admin/billing" search={{ company, month }}>
              View bills
            </Link>
          }
        >
          <p className="admin-dashboard-panel-note">
            {monthFormat.format(new Date(`${report.asOf.day}T00:00:00Z`))}
          </p>
          <dl className="admin-dashboard-billing">
            <div>
              <dt>Billed as of today</dt>
              <dd>{money(report.billedMinor)}</dd>
            </div>
            <div>
              <dt>Payments against this month’s bills</dt>
              <dd>{money(report.paidMinor)}</dd>
            </div>
            <div>
              <dt>Current month balance</dt>
              <dd>{money(report.billedMinor - report.paidMinor)}</dd>
            </div>
            <div>
              <dt>Outstanding on issued bills</dt>
              <dd>
                <Link
                  className="admin-ops-link"
                  to="/admin/billing"
                  search={{ company, status: "outstanding" }}
                >
                  {money(report.outstandingMinor)}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Overdue balance</dt>
              <dd>
                <Link
                  className="admin-ops-link"
                  to="/admin/billing"
                  search={{ company, status: "overdue" }}
                >
                  {money(report.overdueMinor)}
                </Link>
              </dd>
            </div>
          </dl>
          <div className="admin-dashboard-settlement">
            <h3>Last month’s bills</h3>
            {report.priorSettled + report.priorUnsettled > 0 ? (
              <dl>
                <div>
                  <dt>Settled</dt>
                  <dd>
                    <Link
                      className="admin-ops-link"
                      to="/admin/billing"
                      search={{ company, month: report.previousMonth, status: "settled" }}
                    >
                      {report.priorSettled}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt>Not settled</dt>
                  <dd>
                    <Link
                      className="admin-ops-link"
                      to="/admin/billing"
                      search={{ company, month: report.previousMonth, status: "unsettled" }}
                    >
                      {report.priorUnsettled}
                    </Link>
                  </dd>
                </div>
              </dl>
            ) : (
              <p>No bill for last month.</p>
            )}
          </div>
        </DashboardPanel>
      </div>

      <div className="admin-dashboard-secondary-grid">
        <DashboardPanel id="admin-stock-overview" title="Low stock">
          <p className="admin-dashboard-panel-note">Warehouse availability across all companies</p>
          {report.lowStock.length > 0 ? (
            <ul className="admin-dashboard-list">
              {report.lowStock.map((product) => (
                <li key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <span>Reorder at {product.reorderPoint}</span>
                  </div>
                  <span className="admin-dashboard-low">
                    {product.available} {product.unit}s left
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-dashboard-empty">No products are at their reorder level.</p>
          )}
        </DashboardPanel>

        <DashboardPanel
          id="admin-orders-overview"
          title="Orders needing attention"
          action={
            <Link
              className="admin-ops-link"
              to="/admin/orders"
              search={{ company, status: "attention" }}
            >
              View orders
            </Link>
          }
        >
          <p className="admin-dashboard-panel-note">
            {report.ordersNeedingAttention.length} awaiting dispatch or follow-up
          </p>
          {report.ordersNeedingAttention.length > 0 ? (
            <ul className="admin-dashboard-list admin-dashboard-orders">
              {report.ordersNeedingAttention.map((order) => (
                <li key={order.id}>
                  <div>
                    <strong>
                      <Link
                        className="admin-ops-link"
                        to="/admin/orders/$orderId"
                        params={{ orderId: order.id }}
                      >
                        {refLabel(order.id)} · {order.company}
                      </Link>
                    </strong>
                    <span>{formatDay(order.requestedOn)}</span>
                  </div>
                  <span>{order.reason}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-dashboard-empty">No orders need attention for this selection.</p>
          )}
        </DashboardPanel>

        <DashboardPanel title="Recent activity">
          {report.activity.length > 0 ? (
            <ul className="admin-dashboard-list">
              {report.activity.map(
                ({ id, subject, label, day, time, deliveryId, billId, productId }) => (
                  <li key={id}>
                    <Activity className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <strong>
                        {deliveryId ? (
                          <Link
                            className="admin-ops-link"
                            to="/admin/deliveries/$deliveryId"
                            params={{ deliveryId }}
                          >
                            {subject}
                          </Link>
                        ) : billId ? (
                          <Link
                            className="admin-ops-link"
                            to="/admin/billing/bills/$billId"
                            params={{ billId }}
                          >
                            {subject}
                          </Link>
                        ) : (
                          <Link
                            className="admin-ops-link"
                            to="/admin/stock/movements"
                            search={{ product: productId }}
                          >
                            {subject}
                          </Link>
                        )}
                      </strong>
                      <span>
                        {label} · {day === report.asOf.day && time ? `${time} IST` : formatDay(day)}
                      </span>
                    </div>
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p className="admin-dashboard-empty">No recent activity for this selection.</p>
          )}
        </DashboardPanel>
      </div>
    </AdminShell>
  );
}
