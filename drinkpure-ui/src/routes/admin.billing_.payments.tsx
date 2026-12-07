import { createFileRoute } from "@tanstack/react-router";
import { AdminBilling } from "@/components/admin/AdminBilling";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/billing_/payments")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Payments | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminBilling workspace={Route.useLoaderData()} search={Route.useSearch()} payments />;
}
