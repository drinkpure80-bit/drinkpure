import { createFileRoute } from "@tanstack/react-router";
import { AccountEntry } from "@/components/account/AccountEntry";
import { accountHeaders } from "@/lib/account-headers";
import { handleAccountForm } from "@/server/customer-auth";

export const Route = createFileRoute("/account/sign-in")({
  validateSearch: (search: Record<string, unknown>): { message?: string | undefined } => ({
    message: typeof search["message"] === "string" ? search["message"] : undefined,
  }),
  headers: accountHeaders,
  server: { handlers: { POST: ({ request }) => handleAccountForm(request, "sign-in") } },
  component: Page,
});

function Page() {
  return <AccountEntry mode="sign-in" message={Route.useSearch().message} />;
}
