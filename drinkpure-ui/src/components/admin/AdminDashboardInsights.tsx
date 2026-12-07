import { getProductBySlug } from "@/data/products";
import { Link } from "@tanstack/react-router";
import { refLabel } from "@/lib/admin-ui-format";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { AdminDashboardReport } from "@domain/admin-dashboard-report";

const chartConfig = {
  ordered: { label: "Ordered", color: "var(--color-primary-600)" },
  delivered: { label: "Delivered", color: "var(--color-accent-600)" },
} satisfies ChartConfig;

const numberFormat = new Intl.NumberFormat("en-IN");
const compactNumberFormat = new Intl.NumberFormat("en-IN", { notation: "compact" });
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatShortDay(day: string) {
  return shortDate.format(new Date(`${day}T00:00:00Z`));
}

function formatQuantity(quantity: number, unit: string) {
  return `${numberFormat.format(quantity)} ${unit}${quantity === 1 ? "" : "s"}`;
}

export function AdminDashboardInsights({
  trend,
  topProducts,
}: {
  trend: AdminDashboardReport["volumeTrend"];
  topProducts: AdminDashboardReport["topProducts"];
}) {
  return (
    <div className="admin-dashboard-analytics-grid">
      <section
        className="admin-dashboard-panel admin-dashboard-trend"
        aria-labelledby="admin-volume-title"
      >
        <div className="admin-dashboard-panel-heading">
          <div>
            <h2 id="admin-volume-title">Bottle volume</h2>
            <p className="admin-dashboard-panel-note">Weekly totals through today</p>
          </div>
          <dl className="admin-dashboard-legend" aria-label="Chart series">
            <div>
              <dt className="sr-only">First series</dt>
              <dd>
                <i data-series="ordered" />
                Ordered
              </dd>
            </div>
            <div>
              <dt className="sr-only">Second series</dt>
              <dd>
                <i data-series="delivered" />
                Delivered
              </dd>
            </div>
          </dl>
        </div>
        <ChartContainer config={chartConfig} className="admin-dashboard-chart aspect-auto">
          <AreaChart
            data={trend}
            accessibilityLayer
            margin={{ left: 2, right: 8, top: 12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="admin-ordered-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--color-ordered)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="var(--color-ordered)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="admin-delivered-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--color-delivered)" stopOpacity={0.15} />
                <stop offset="100%" stopColor="var(--color-delivered)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border-subtle)" strokeDasharray="4 4" />
            <XAxis
              dataKey="end"
              tickFormatter={formatShortDay}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={14}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              width={38}
              tickCount={5}
              tickFormatter={(value: number) => compactNumberFormat.format(value)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent labelFormatter={(label) => formatShortDay(String(label))} />
              }
            />
            <Area
              type="monotone"
              dataKey="ordered"
              fill="url(#admin-ordered-fill)"
              stroke="var(--color-ordered)"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="delivered"
              fill="url(#admin-delivered-fill)"
              stroke="var(--color-delivered)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
        <details className="admin-dashboard-chart-data">
          <summary>View chart data</summary>
          <table className="admin-dashboard-table">
            <thead>
              <tr>
                <th scope="col">Week ending</th>
                <th scope="col">Ordered</th>
                <th scope="col">Delivered</th>
              </tr>
            </thead>
            <tbody>
              {trend.map((week) => (
                <tr key={week.end}>
                  <th scope="row">{formatShortDay(week.end)}</th>
                  <td>{numberFormat.format(week.ordered)}</td>
                  <td>{numberFormat.format(week.delivered)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <section className="admin-dashboard-panel" aria-labelledby="admin-top-products-title">
        <h2 id="admin-top-products-title">Top ordered products</h2>
        <p className="admin-dashboard-panel-note">Ranked by orders this month</p>
        {topProducts.length ? (
          <ul className="admin-dashboard-products">
            {topProducts.map((product) => (
              <li key={product.id}>
                <span className="admin-dashboard-product-thumb">
                  <img
                    src={getProductBySlug(product.id)?.image}
                    alt=""
                    width={40}
                    height={48}
                    loading="lazy"
                  />
                </span>
                <div className="admin-dashboard-product-name">
                  <strong>{product.name}</strong>
                  <span>
                    {product.orders} {product.orders === 1 ? "order" : "orders"}
                  </span>
                </div>
                <div className="admin-dashboard-product-stock">
                  <strong data-low={product.available <= product.reorderPoint}>
                    {product.available <= product.reorderPoint ? "Low stock" : "Available"}
                  </strong>
                  <span>{formatQuantity(product.available, product.unit)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-dashboard-empty">
            No products ordered this month for this selection.
          </p>
        )}
      </section>
    </div>
  );
}

export function AdminLatestOrders({ orders }: { orders: AdminDashboardReport["latestOrders"] }) {
  return (
    <section
      id="admin-latest-orders"
      className="admin-dashboard-panel admin-dashboard-latest"
      aria-labelledby="admin-latest-orders-title"
    >
      <div className="admin-dashboard-panel-heading">
        <h2 id="admin-latest-orders-title">Latest orders</h2>
        <span className="admin-dashboard-panel-note">By order date</span>
      </div>
      {orders.length ? (
        <div
          className="admin-dashboard-table-window"
          role="region"
          aria-label="Latest order records"
          tabIndex={0}
        >
          <table className="admin-dashboard-table admin-dashboard-order-table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Company</th>
                <th scope="col">Product / Quantity</th>
                <th scope="col">Placed</th>
                <th scope="col">Requested</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <th scope="row">
                    <Link
                      className="admin-ops-link"
                      to="/admin/orders/$orderId"
                      params={{ orderId: order.id }}
                    >
                      {refLabel(order.id)}
                    </Link>
                  </th>
                  <td>{order.company}</td>
                  <td>
                    {order.lines.map((line) => (
                      <div key={line.id}>
                        <strong>{line.name}</strong>
                        <span>{formatQuantity(line.quantity, line.unit)}</span>
                      </div>
                    ))}
                  </td>
                  <td>{formatShortDay(order.placedOn)}</td>
                  <td>{formatShortDay(order.requestedOn)}</td>
                  <td>
                    <span className="admin-dashboard-status" data-status={order.status}>
                      {order.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="admin-dashboard-empty">No orders have been placed for this selection.</p>
      )}
    </section>
  );
}
