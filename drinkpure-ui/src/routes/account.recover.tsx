import { createFileRoute } from "@tanstack/react-router";
import { AccountEntry } from "@/components/account/AccountEntry";
import { accountHeaders } from "@/lib/account-headers";
import { handleAccountForm } from "@/server/customer-auth";

export const Route = createFileRoute("/account/recover")({
  validateSearch: (search: Record<string, unknown>): { message?: string | undefined } => ({
    message: typeof search["message"] === "string" ? search["message"] : undefined,
  }),
  headers: accountHeaders,
  server: { handlers: { POST: ({ request }) => handleAccountForm(request, "recover") } },
  component: Page,
});

function Page() {
  return <AccountEntry mode="recover" message={Route.useSearch().message} />;
}
