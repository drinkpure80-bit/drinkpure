import { createFileRoute } from "@tanstack/react-router";
import { AdminCompanies } from "@/components/admin/AdminCompanies";
import { adminSearch } from "@/lib/admin-search";
import { getAdminCompanies } from "@/lib/admin-companies";

export const Route = createFileRoute("/admin/companies")({
  validateSearch: adminSearch,
  loader: () => getAdminCompanies(),
  headers: () => ({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  }),
  head: () => ({ meta: [{ title: "Companies | DrinkPure Admin" }] }),
  component: CompaniesPage,
});

function CompaniesPage() {
  const { report, actor, canEdit } = Route.useLoaderData();
  return (
    <AdminCompanies
      report={report}
      actor={actor}
      canEdit={canEdit}
      searchState={Route.useSearch()}
    />
  );
}
