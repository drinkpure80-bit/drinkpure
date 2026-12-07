import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminCompanyManagement } from "@/components/admin/AdminCompanyManagement";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { RecordNotFound } from "@/components/admin/AdminOperationsUI";

export const Route = createFileRoute("/admin/companies_/$companyId_/locations")({
  loader: async ({ params }) => {
    const workspace = await getAdminWorkspace();
    if (!workspace.data.companies.some((item) => item.id === params.companyId)) throw notFound();
    return workspace;
  },
  notFoundComponent: () => <RecordNotFound label="Company" back="/admin/companies" />,
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Company locations | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return (
    <AdminCompanyManagement
      workspace={Route.useLoaderData()}
      locations
      companyId={Route.useParams().companyId}
    />
  );
}
