import { createFileRoute } from "@tanstack/react-router";
import { AdminStock } from "@/components/admin/AdminStock";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/stock")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Stock | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminStock workspace={Route.useLoaderData()} search={Route.useSearch()} />;
}
