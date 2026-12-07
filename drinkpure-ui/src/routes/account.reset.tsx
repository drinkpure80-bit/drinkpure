import { createFileRoute } from "@tanstack/react-router";
import { AccountEntry } from "@/components/account/AccountEntry";
import { accountHeaders } from "@/lib/account-headers";
import { handleAccountForm } from "@/server/customer-auth";
import { getRecoveryAccess } from "@/lib/customer-account";

export const Route = createFileRoute("/account/reset")({
  validateSearch: (search: Record<string, unknown>): { message?: string | undefined } => ({
    message: typeof search["message"] === "string" ? search["message"] : undefined,
  }),
  headers: accountHeaders,
  loader: () => getRecoveryAccess(),
  server: { handlers: { POST: ({ request }) => handleAccountForm(request, "reset") } },
  component: Page,
});

function Page() {
  return (
    <AccountEntry
      mode="reset"
      message={Route.useSearch().message}
      resetReady={Route.useLoaderData()}
    />
  );
}
