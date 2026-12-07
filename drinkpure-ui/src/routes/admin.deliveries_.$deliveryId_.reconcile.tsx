import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminDeliveryDetail } from "@/components/admin/AdminDeliveries";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";
import { RecordNotFound } from "@/components/admin/AdminOperationsUI";

export const Route = createFileRoute("/admin/deliveries_/$deliveryId_/reconcile")({
  validateSearch: adminSearch,
  loader: async ({ params }) => {
    const workspace = await getAdminWorkspace();
    if (!workspace.data.deliveries.some((item) => item.id === params.deliveryId)) throw notFound();
    return workspace;
  },
  notFoundComponent: () => <RecordNotFound label="Delivery" back="/admin/deliveries" />,
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Reconcile delivery | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return (
    <AdminDeliveryDetail
      workspace={Route.useLoaderData()}
      search={Route.useSearch()}
      reconciliation
      deliveryId={Route.useParams().deliveryId}
    />
  );
}
