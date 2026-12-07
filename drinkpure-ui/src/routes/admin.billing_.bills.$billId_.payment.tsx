import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminBillDetail } from "@/components/admin/AdminBilling";
import { adminPageHeaders, getAdminWorkspace } from "@/lib/admin-workspace";
import { adminSearch } from "@/lib/admin-search";
import { RecordNotFound } from "@/components/admin/AdminOperationsUI";

export const Route = createFileRoute("/admin/billing_/bills/$billId_/payment")({
  validateSearch: adminSearch,
  loader: async ({ params }) => {
    const workspace = await getAdminWorkspace();
    if (!workspace.data.bills.some((item) => item.id === params.billId)) throw notFound();
    return workspace;
  },
  notFoundComponent: () => <RecordNotFound label="Bill" back="/admin/billing" />,
  headers: adminPageHeaders,
  head: () => ({ meta: [{ title: "Record payment | DrinkPure Admin" }] }),
  component: Page,
});

function Page() {
  return (
    <AdminBillDetail
      workspace={Route.useLoaderData()}
      search={Route.useSearch()}
      payment
      billId={Route.useParams().billId}
    />
  );
}
