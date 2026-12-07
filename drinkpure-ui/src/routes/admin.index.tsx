import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminDashboard } from "@/lib/admin-dashboard";
import { isSameOriginForm, signOutAdmin } from "@/server/admin-auth";

interface AdminDashboardSearch {
  company?: string;
}

export const Route = createFileRoute("/admin/")({
  validateSearch: (search: Record<string, unknown>): AdminDashboardSearch => {
    const company = search["company"];
    return typeof company === "string" && /^company-[a-f0-9-]{1,36}$/.test(company)
      ? { company }
      : {};
  },
  loaderDeps: ({ search }) => ({ company: search.company }),
  loader: ({ deps }) =>
    getAdminDashboard({ data: deps.company ? { companyId: deps.company } : {} }),
  headers: () => ({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  }),
  head: () => ({ meta: [{ title: "Admin Dashboard | DrinkPure" }] }),
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginForm(request)) return new Response("Forbidden", { status: 403 });

        await signOutAdmin().catch(() => undefined);
        return new Response(null, {
          status: 303,
          headers: { Location: "/admin/sign-in", "Cache-Control": "private, no-store" },
        });
      },
    },
  },
  component: AdminPortalPage,
});

function AdminPortalPage() {
  const report = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const refreshDashboard = useServerFn(getAdminDashboard);

  return (
    <AdminDashboard
      key={report.selectedCompanyId ?? "all-companies"}
      initialReport={report}
      onChangeCompany={(company) => {
        void navigate({ search: company ? { company } : {}, resetScroll: false });
      }}
      onRefresh={() =>
        refreshDashboard({
          data: report.selectedCompanyId ? { companyId: report.selectedCompanyId } : {},
        })
      }
    />
  );
}
