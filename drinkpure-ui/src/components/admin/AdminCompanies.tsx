import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Droplets,
  ListFilter,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import type { AdminSearch } from "@/lib/admin-search";
import { useListNavigation } from "./useAdminListNavigation";
import { AdminShell } from "@/components/admin/AdminShell";
import type { AdminCompaniesReport } from "@domain/admin-companies-report";
import { formatCurrency } from "@/lib/formatCurrency";

const number = new Intl.NumberFormat("en-IN");
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" });

const settlements = {
  settled: "Settled",
  unsettled: "Not settled",
  none: "No bill",
};

function settlementKey(status: boolean | null) {
  if (status === null) return "none";
  return status ? "settled" : "unsettled";
}

function money(minor: number) {
  return formatCurrency(minor / 100, 2);
}

export function AdminCompanies({
  report,
  actor,
  canEdit,
  searchState,
}: {
  report: AdminCompaniesReport;
  actor: string;
  canEdit: boolean;
  searchState: AdminSearch;
}) {
  const update = useListNavigation(searchState);
  const [query, setQuery] = useState(searchState.q ?? "");
  const filter = searchState.status ?? "";
  const city = searchState.location ?? "";
  const accountStatus = searchState.assignee ?? "";
  const [pageSize, setPageSize] = useState(8);
  const cities = [...new Set(report.companies.map((company) => company.city))].sort();
  const currentMonth = month.format(new Date(`${report.monthStart}T00:00:00Z`));
  const previousMonth = month.format(new Date(`${report.previousMonth}-01T00:00:00Z`));
  const search = query.trim().toLowerCase();
  const matches = report.companies.filter(
    (company) =>
      (!filter || settlementKey(company.settlement) === filter) &&
      (!city || company.city === city) &&
      (!accountStatus || (accountStatus === "archived") === company.archived) &&
      [company.name, company.primaryContact, company.city, ...company.offices].some((value) =>
        value.toLowerCase().includes(search),
      ),
  );
  const pageCount = Math.ceil(matches.length / pageSize);
  const page = Math.min(searchState.page ?? 1, Math.max(1, pageCount));
  const setPage = (value: number) => update({ page: value === 1 ? undefined : value });
  const start = (page - 1) * pageSize;
  const visibleCompanies = matches.slice(start, start + pageSize);
  const metrics = [
    {
      label: "Companies",
      value: number.format(report.companies.length),
      period: "All accounts",
      icon: Users,
    },
    {
      label: "Bottles ordered",
      value: number.format(report.bottles),
      period: `${currentMonth} orders`,
      icon: Droplets,
    },
    {
      label: "Billed as of today",
      value: money(report.billedMinor),
      period: `${currentMonth} deliveries`,
      icon: CircleDollarSign,
    },
    {
      label: "Last bills not settled",
      value: number.format(report.unsettled),
      period: `${previousMonth} bills`,
      icon: Wallet,
    },
  ];

  return (
    <AdminShell actor={actor}>
      <header className="admin-dashboard-heading">
        <div>
          <p className="admin-dashboard-date">
            {date.format(new Date(`${report.asOf}T00:00:00Z`))}
          </p>
          <h1>Companies</h1>
        </div>
        {canEdit && (
          <Link className="admin-ops-link" to="/admin/companies/new">
            New company
          </Link>
        )}
      </header>

      <dl aria-label="Company totals" className="admin-dashboard-metrics admin-companies-metrics">
        {metrics.map(({ label, value, period, icon: Icon }) => (
          <div className="admin-dashboard-panel admin-companies-metric" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
            <small>{period}</small>
            <Icon className="admin-companies-metric-icon" aria-hidden="true" />
          </div>
        ))}
      </dl>

      <section
        className="admin-dashboard-panel admin-companies-directory"
        aria-labelledby="company-directory-title"
      >
        <div className="admin-companies-toolbar">
          <h2 id="company-directory-title">Company directory</h2>
          <div className="admin-companies-controls">
            <label className="admin-companies-search">
              <span className="sr-only">Search companies</span>
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search companies"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  update({ q: event.target.value || undefined, page: undefined });
                }}
              />
            </label>
            <label className="admin-companies-filter">
              <span className="sr-only">Filter by last bill status</span>
              <ListFilter size={16} aria-hidden="true" />
              <select
                value={filter}
                onChange={(event) => {
                  update({ status: event.target.value || undefined, page: undefined });
                }}
              >
                <option value="">Last bill status</option>
                {Object.entries(settlements).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-companies-filter">
              <span className="sr-only">Filter by city</span>
              <select
                value={city}
                onChange={(event) =>
                  update({ location: event.target.value || undefined, page: undefined })
                }
              >
                <option value="">City</option>
                {cities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="admin-companies-filter">
              <span className="sr-only">Filter by account status</span>
              <select
                value={accountStatus}
                onChange={(event) =>
                  update({ assignee: event.target.value || undefined, page: undefined })
                }
              >
                <option value="">Account status</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>
        </div>
        <div
          className="admin-companies-scroll"
          role="region"
          aria-label="Company records"
          tabIndex={0}
        >
          <table className="admin-companies-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Primary contact</th>
                <th scope="col">Offices</th>
                <th scope="col" className="admin-companies-number">
                  Bottles ordered<span>{currentMonth}</span>
                </th>
                <th scope="col" className="admin-companies-number">
                  Billed to date<span>{currentMonth}</span>
                </th>
                <th scope="col">
                  Last bill<span>{previousMonth}</span>
                </th>
                <th scope="col">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleCompanies.map((company) => {
                const status = settlementKey(company.settlement);
                return (
                  <tr key={company.id}>
                    <th scope="row">
                      <div className="admin-companies-identity">
                        <span className="admin-companies-initials" aria-hidden="true">
                          {company.name
                            .split(" ")
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join("")}
                        </span>
                        <span>
                          {company.name}
                          <small>
                            {company.city}
                            {company.archived && " · Archived"}
                          </small>
                        </span>
                      </div>
                    </th>
                    <td>{company.primaryContact}</td>
                    <td>{company.offices.length}</td>
                    <td className="admin-companies-number">{number.format(company.bottles)}</td>
                    <td className="admin-companies-number">{money(company.billedMinor)}</td>
                    <td>
                      <span className={`admin-companies-status is-${status}`}>
                        {settlements[status]}
                      </span>
                    </td>
                    <td>
                      <Link
                        className="admin-companies-action"
                        to="/admin/companies/$companyId"
                        params={{ companyId: company.id }}
                        search={{ ...searchState, q: query || undefined }}
                        aria-label={`View profile for ${company.name}`}
                        title="View company profile"
                      >
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {!visibleCompanies.length && (
                <tr>
                  <td colSpan={7} className="admin-companies-empty">
                    No companies match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-companies-footer">
          <div className="admin-companies-results">
            <span aria-live="polite">
              {matches.length
                ? `${start + 1}–${start + visibleCompanies.length} of ${matches.length} companies`
                : "0 companies"}
            </span>
            <label>
              Rows per page{" "}
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={8}>8</option>
                <option value={16}>16</option>
                <option value={24}>24</option>
              </select>
            </label>
          </div>
          {pageCount > 1 && (
            <nav aria-label="Company directory pages" className="admin-companies-pagination">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  aria-current={page === pageNumber ? "page" : undefined}
                  aria-label={`Page ${pageNumber}`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                disabled={page === pageCount}
                onClick={() => setPage(page + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
