import { createFileRoute } from "@tanstack/react-router";
import { AdminCompanyManagement } from "@/components/admin/AdminCompanyManagement";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";

export const Route = createFileRoute("/admin/companies_/new")({
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "New company | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminCompanyManagement workspace={Route.useLoaderData()} />;
}
