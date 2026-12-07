import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminCompanyContacts } from "@/components/admin/AdminCompanyContacts";
import { RecordNotFound } from "@/components/admin/AdminOperationsUI";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";

export const Route = createFileRoute("/admin/companies_/$companyId_/contacts")({
  loader: async ({ params }) => {
    const workspace = await getAdminWorkspace();
    if (!workspace.data.companies.some((item) => item.id === params.companyId)) throw notFound();
    return workspace;
  },
  notFoundComponent: () => <RecordNotFound label="Company" back="/admin/companies" />,
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Company contacts | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return (
    <AdminCompanyContacts
      workspace={Route.useLoaderData()}
      companyId={Route.useParams().companyId}
    />
  );
}
