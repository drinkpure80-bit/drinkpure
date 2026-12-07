import { createFileRoute } from "@tanstack/react-router";
import { AdminDeliveries } from "@/components/admin/AdminDeliveries";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/deliveries")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Live deliveries | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminDeliveries initial={Route.useLoaderData()} search={Route.useSearch()} />;
}
