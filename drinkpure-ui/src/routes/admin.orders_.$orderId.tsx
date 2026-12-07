import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminOrderDetail } from "@/components/admin/AdminOrders";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";
import { RecordNotFound } from "@/components/admin/AdminOperationsUI";

export const Route = createFileRoute("/admin/orders_/$orderId")({
  validateSearch: adminSearch,
  loader: async ({ params }) => {
    const workspace = await getAdminWorkspace();
    if (!workspace.data.orders.some((item) => item.id === params.orderId)) throw notFound();
    return workspace;
  },
  notFoundComponent: () => <RecordNotFound label="Order" back="/admin/orders" />,
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Order detail | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return (
    <AdminOrderDetail
      workspace={Route.useLoaderData()}
      search={Route.useSearch()}
      orderId={Route.useParams().orderId}
    />
  );
}
