import { Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, CircleDollarSign, Droplets, MapPin, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/DrinkPureUI";
import type { AdminCompanyProfileReport } from "@domain/admin-company-profile-report";
import type { AdminSearch } from "@/lib/admin-search";
import { refLabel } from "@/lib/admin-ui-format";
import { formatCurrency } from "@/lib/formatCurrency";

const number = new Intl.NumberFormat("en-IN");
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatDate = (day: string) => date.format(new Date(`${day}T00:00:00Z`));
const formatMonth = (day: string) => month.format(new Date(`${day}T00:00:00Z`));
const money = (minor: number) => formatCurrency(minor / 100, 2);

type Props = {
  report: AdminCompanyProfileReport;
  actor: string;
  directorySearch: AdminSearch;
  canEditSettlement: boolean;
  onSettle: (billId: string, settled: boolean) => Promise<"saved" | "bill-changed" | "unavailable">;
};

export function AdminCompanyProfile({
  report,
  actor,
  directorySearch,
  canEditSettlement,
  onSettle,
}: Props) {
  const { company, previousBill, locations, orders, deliveries } = report;
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const period = formatMonth(report.monthStart);
  const previousPeriod = formatMonth(`${report.previousMonth}-01`);

  const metrics = [
    {
      label: "Bottles ordered",
      value: number.format(report.bottlesOrdered),
      note: period,
      icon: Droplets,
    },
    {
      label: "Billed as of today",
      value: money(report.billed),
      note: `Through ${formatDate(report.asOf)}`,
      icon: CircleDollarSign,
    },
    {
      label: "Current balance",
      value: money(report.balance),
      note: `${money(report.paid)} paid this month`,
      icon: Wallet,
    },
  ];

  async function saveSettlement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!previousBill || saving) return;
    const settled = new FormData(event.currentTarget).get("settled") === "yes";
    setSaving(true);
    setNotice(undefined);
    try {
      const result = await onSettle(previousBill.id, settled);
      if (result === "saved") {
        setNotice({ text: "Last bill status saved.", error: false });
      } else {
        setNotice({
          text:
            result === "bill-changed"
              ? "The billing period changed. Check the latest bill and try again."
              : "Settlement updates are unavailable.",
          error: true,
        });
      }
    } catch {
      setNotice({ text: "The status could not be saved. Try again.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell actor={actor}>
      <Link to="/admin/companies" search={directorySearch} className="admin-profile-back">
        <ArrowLeft size={16} aria-hidden="true" /> Companies
      </Link>
      <header className="admin-dashboard-heading admin-profile-heading">
        <span className="admin-profile-mark" aria-hidden="true">
          <Building2 size={24} />
        </span>
        <div>
          <p className="admin-dashboard-date">{company.city}</p>
          <h1>{company.name}</h1>
        </div>
        {canEditSettlement && (
          <div className="admin-ops-panel-heading ml-auto">
            <Link
              className="admin-ops-link"
              to="/admin/companies/$companyId/edit"
              params={{ companyId: company.id }}
            >
              Edit company
            </Link>
            {!company.archived && (
              <Link
                className="admin-ops-link"
                to="/admin/orders/new"
                search={{ company: company.id }}
              >
                New order
              </Link>
            )}
          </div>
        )}
      </header>

      <dl
        className="admin-dashboard-metrics admin-profile-metrics"
        aria-label="Current month summary"
      >
        {metrics.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="admin-dashboard-panel admin-companies-metric">
            <dt>{label}</dt>
            <dd>{value}</dd>
            <small>{note}</small>
            <Icon className="admin-companies-metric-icon" aria-hidden="true" />
          </div>
        ))}
      </dl>

      <div className="admin-profile-details">
        <section className="admin-dashboard-panel">
          <div className="admin-ops-panel-heading">
            <h2>Company details</h2>
            <Link
              className="admin-ops-link"
              to="/admin/companies/$companyId/contacts"
              params={{ companyId: company.id }}
            >
              View contacts
            </Link>
          </div>
          <dl className="admin-profile-facts">
            <div>
              <dt>Primary contact</dt>
              <dd>
                {company.primaryContact}
                <small>{company.primaryContactEmail}</small>
              </dd>
            </div>
            <div>
              <dt>Billing contact</dt>
              <dd>{company.billingContact}</dd>
            </div>
            <div>
              <dt>City</dt>
              <dd>{company.city}</dd>
            </div>
          </dl>
          <h3>Delivery locations</h3>
          <Link
            className="admin-ops-link"
            to="/admin/companies/$companyId/locations"
            params={{ companyId: company.id }}
          >
            View locations
          </Link>
          {locations.length ? (
            <ul className="admin-profile-location-list">
              {locations.map((location) => (
                <li key={location.id}>
                  <MapPin size={16} aria-hidden="true" />
                  {location.name}
                  {location.archived && " · Archived"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-dashboard-empty">No delivery locations.</p>
          )}
        </section>

        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-panel-heading">
            <div>
              <h2>Last month’s bill</h2>
              <p className="admin-dashboard-panel-note">{previousPeriod}</p>
            </div>
            {previousBill && (
              <span
                className={`admin-companies-status ${previousBill.settled ? "is-settled" : "is-unsettled"}`}
              >
                {previousBill.settled ? "Settled" : "Not settled"}
              </span>
            )}
          </div>
          {previousBill ? (
            <>
              <dl className="admin-profile-bill-totals">
                <div>
                  <dt>Billed</dt>
                  <dd>{money(previousBill.billed)}</dd>
                </div>
                <div>
                  <dt>Paid</dt>
                  <dd>{money(previousBill.paid)}</dd>
                </div>
                <div>
                  <dt>Balance</dt>
                  <dd>{money(previousBill.balance)}</dd>
                </div>
              </dl>
              <p className="admin-dashboard-panel-note">
                <Link
                  className="admin-ops-link"
                  to="/admin/billing/bills/$billId"
                  params={{ billId: previousBill.id }}
                >
                  {refLabel(previousBill.id)}
                </Link>
                {previousBill.dueOn && ` · Due ${formatDate(previousBill.dueOn)}`}
              </p>
              {canEditSettlement && (
                <form className="admin-profile-settlement" onSubmit={saveSettlement}>
                  <label htmlFor="settlement-status">Settlement status</label>
                  <div className="admin-dashboard-controls">
                    <select
                      id="settlement-status"
                      name="settled"
                      key={`${previousBill.id}:${previousBill.settled}`}
                      defaultValue={previousBill.settled ? "yes" : "no"}
                      disabled={saving}
                    >
                      <option value="yes">Settled</option>
                      <option value="no">Not settled</option>
                    </select>
                    <Button type="submit" size="sm" disabled={saving}>
                      {saving ? "Saving…" : "Save status"}
                    </Button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <p className="admin-dashboard-empty">No bill was issued for {previousPeriod}.</p>
          )}
          {notice && (
            <p
              className={notice.error ? "admin-dashboard-error" : "admin-dashboard-panel-note"}
              role={notice.error ? "alert" : "status"}
            >
              {notice.text}
            </p>
          )}
        </section>
      </div>

      <section
        className="admin-dashboard-panel admin-profile-history"
        aria-labelledby="profile-orders-title"
      >
        <div className="admin-ops-panel-heading">
          <h2 id="profile-orders-title">Recent orders</h2>
          <Link
            className="admin-ops-link"
            to="/admin/orders"
            search={{ company: company.id, month: report.monthStart.slice(0, 7) }}
          >
            This month’s orders
          </Link>
          <Link
            className="admin-ops-link"
            to="/admin/billing"
            search={{ company: company.id, month: report.monthStart.slice(0, 7) }}
          >
            Current bill
          </Link>
        </div>
        {orders.length ? (
          <div
            className="admin-companies-scroll"
            tabIndex={0}
            role="region"
            aria-labelledby="profile-orders-title"
          >
            <table className="admin-companies-table admin-profile-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Placed</th>
                  <th scope="col">Requested delivery</th>
                  <th scope="col">Location</th>
                  <th scope="col">Products</th>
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
                    <td>{formatDate(order.placedOn)}</td>
                    <td>{formatDate(order.requestedOn)}</td>
                    <td>{order.location}</td>
                    <td>
                      {order.lines.map((line) => (
                        <div key={line.id}>
                          {number.format(line.quantity)} × {line.name} ({line.unit})
                        </div>
                      ))}
                    </td>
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
          <p className="admin-dashboard-empty">No orders placed yet.</p>
        )}
      </section>

      <section
        className="admin-dashboard-panel admin-profile-history"
        aria-labelledby="profile-deliveries-title"
      >
        <h2 id="profile-deliveries-title">Recent deliveries</h2>
        {deliveries.length ? (
          <div
            className="admin-companies-scroll"
            tabIndex={0}
            role="region"
            aria-labelledby="profile-deliveries-title"
          >
            <table className="admin-companies-table admin-profile-table">
              <thead>
                <tr>
                  <th scope="col">Delivery</th>
                  <th scope="col">Order</th>
                  <th scope="col">Location</th>
                  <th scope="col">Delivery window</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((delivery) => (
                  <tr key={delivery.id}>
                    <th scope="row">
                      <Link
                        className="admin-ops-link"
                        to="/admin/deliveries/$deliveryId"
                        params={{ deliveryId: delivery.id }}
                      >
                        {refLabel(delivery.id)}
                      </Link>
                    </th>
                    <td>
                      <Link
                        className="admin-ops-link"
                        to="/admin/orders/$orderId"
                        params={{ orderId: delivery.orderId }}
                      >
                        {refLabel(delivery.orderId)}
                      </Link>
                    </td>
                    <td>{delivery.location}</td>
                    <td>
                      {formatDate(delivery.day)}
                      <br />
                      {delivery.windowStart}–{delivery.windowEnd}
                    </td>
                    <td>
                      <span className="admin-dashboard-status" data-status={delivery.status}>
                        {delivery.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-dashboard-empty">No delivery stops yet.</p>
        )}
      </section>
    </AdminShell>
  );
}
