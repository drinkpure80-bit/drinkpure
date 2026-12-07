import { createFileRoute } from "@tanstack/react-router";
import { AdminOrders } from "@/components/admin/AdminOrders";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/orders")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Orders | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminOrders workspace={Route.useLoaderData()} search={Route.useSearch()} />;
}
