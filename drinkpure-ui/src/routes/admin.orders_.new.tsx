import { createFileRoute } from "@tanstack/react-router";
import { AdminNewOrder } from "@/components/admin/AdminOrders";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/orders_/new")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "New order | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminNewOrder workspace={Route.useLoaderData()} search={Route.useSearch()} />;
}
