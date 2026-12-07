import { createFileRoute } from "@tanstack/react-router";
import { AdminPrepareDelivery } from "@/components/admin/AdminDeliveries";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";

export const Route = createFileRoute("/admin/deliveries_/new")({
  validateSearch: adminSearch,
  loader: () => getAdminWorkspace(),
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Prepare delivery | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return <AdminPrepareDelivery workspace={Route.useLoaderData()} search={Route.useSearch()} />;
}
