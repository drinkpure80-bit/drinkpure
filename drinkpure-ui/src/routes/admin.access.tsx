import { createFileRoute, redirect, isRedirect } from "@tanstack/react-router";
import { accessChange } from "@domain/accounts";
import { AdminShell } from "@/components/admin/AdminShell";
import { Field, PageHeading, Panel } from "@/components/admin/AdminOperationsUI";
import { Button } from "@/components/ui/DrinkPureUI";
import { accountHeaders } from "@/lib/account-headers";
import { getAccessWorkspace } from "@/lib/customer-account";
import { adminRequest, isSameOriginForm } from "@/server/admin-auth";
import { accountRedirect } from "@/server/customer-auth";
import { ApiError } from "@/server/api-client";

export const Route = createFileRoute("/admin/access")({
  validateSearch: (search: Record<string, unknown>): { message?: string | undefined } => ({
    message: typeof search["message"] === "string" ? search["message"] : undefined,
  }),
  headers: accountHeaders,
  head: () => ({ meta: [{ title: "Account access | DrinkPure Admin" }] }),
  loader: () => getAccessWorkspace(),
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginForm(request))
          return new Response("Forbidden", { status: 403, headers: accountHeaders() });
        const values = await request.formData().catch(() => null);
        const input = accessChange.safeParse({
          kind: values?.get("kind"),
          userId: values?.get("userId"),
          companyId: values?.get("companyId"),
          active: values?.get("active") === "true",
        });
        if (!input.success) return accountRedirect("/admin/access?message=invalid");
        try {
          await adminRequest("/v1/account/access", input.data);
          return accountRedirect("/admin/access?message=saved");
        } catch (error) {
          if (isRedirect(error)) throw error;
          if (error instanceof ApiError && error.statusCode === 403)
            throw redirect({ to: "/admin" });
          return accountRedirect("/admin/access?message=invalid");
        }
      },
    },
  },
  component: AccountsAccess,
});

function AccountsAccess() {
  const report = Route.useLoaderData();
  const message = Route.useSearch().message;
  const names = new Map(report.companies.map(({ id, name }) => [id, name]));
  return (
    <AdminShell actor={report.actor} role="admin">
      <PageHeading
        title="Account access"
        subtitle="Manage staff permissions and customer company access"
      />
      {message === "saved" && (
        <p role="status" className="mb-4 text-sm">
          Access updated.
        </p>
      )}
      {message === "invalid" && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          The change could not be saved. Check the account and company.
        </p>
      )}
      {!report.people.length && (
        <Panel title="Accounts">
          <p>Accounts appear here after their first successful sign-in.</p>
        </Panel>
      )}
      {report.people.map((person) => (
        <Panel key={person.id} title={person.email}>
          <p className="text-sm text-ink-secondary">
            {person.role === "admin" ? "Administrator" : person.staffActive ? "Staff" : "Customer"}
            {person.requestedCompany && ` · Requested ${person.requestedCompany}`}
          </p>
          {person.role !== "admin" && (
            <>
              {!person.staffActive && report.companies.length > 0 && (
                <form
                  method="post"
                  action="/admin/access"
                  className="mt-3 flex flex-wrap items-end gap-3"
                >
                  <input type="hidden" name="kind" value="membership" />
                  <input type="hidden" name="userId" value={person.id} />
                  <input type="hidden" name="active" value="true" />
                  <Field label="Company">
                    <select name="companyId" required defaultValue="">
                      <option value="" disabled>
                        Choose a company
                      </option>
                      {report.companies.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Button type="submit" size="sm">
                    Grant company access
                  </Button>
                </form>
              )}
              {person.companyIds.map((companyId) => (
                <form
                  key={companyId}
                  method="post"
                  action="/admin/access"
                  className="mt-3 flex flex-wrap items-center gap-3"
                >
                  <input type="hidden" name="kind" value="membership" />
                  <input type="hidden" name="userId" value={person.id} />
                  <input type="hidden" name="companyId" value={companyId} />
                  <input type="hidden" name="active" value="false" />
                  <span className="text-sm">{names.get(companyId) ?? "Archived company"}</span>
                  <Button type="submit" size="sm" variant="outline">
                    Revoke company access
                  </Button>
                </form>
              ))}
              <form method="post" action="/admin/access" className="mt-3">
                <input type="hidden" name="kind" value="staff" />
                <input type="hidden" name="userId" value={person.id} />
                <input type="hidden" name="active" value={String(!person.staffActive)} />
                <Button type="submit" size="sm" variant="outline">
                  {person.staffActive ? "Revoke staff access" : "Grant staff access"}
                </Button>
              </form>
            </>
          )}
        </Panel>
      ))}
    </AdminShell>
  );
}
