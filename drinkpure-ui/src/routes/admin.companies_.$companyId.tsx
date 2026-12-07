import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AdminCompanyProfile } from "@/components/admin/AdminCompanyProfile";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminSearch } from "@/lib/admin-search";
import { getAdminCompanyProfile, updateAdminCompanySettlement } from "@/lib/admin-company-profile";

export const Route = createFileRoute("/admin/companies_/$companyId")({
  validateSearch: adminSearch,
  loader: ({ params }) => getAdminCompanyProfile({ data: { companyId: params.companyId } }),
  headers: () => ({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  }),
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.report.company.name ?? "Company"} | DrinkPure Admin` }],
  }),
  component: CompanyProfilePage,
  notFoundComponent: () => (
    <AdminShell>
      <section className="admin-dashboard-panel">
        <h1>Company not found</h1>
        <Link to="/admin/companies" className="admin-dashboard-back">
          Back to companies
        </Link>
      </section>
    </AdminShell>
  ),
});

function CompanyProfilePage() {
  const { report, canEditSettlement, actor } = Route.useLoaderData();
  const save = useServerFn(updateAdminCompanySettlement);
  const router = useRouter();

  return (
    <AdminCompanyProfile
      key={report.company.id}
      report={report}
      actor={actor}
      directorySearch={Route.useSearch()}
      canEditSettlement={canEditSettlement}
      onSettle={async (billId, settled) => {
        const result = await save({ data: { companyId: report.company.id, billId, settled } });
        await router.invalidate();
        return result;
      }}
    />
  );
}
