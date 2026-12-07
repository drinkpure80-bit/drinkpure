import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/DrinkPureUI";
import { accountHeaders } from "@/lib/account-headers";
import { handleAccountForm } from "@/server/customer-auth";

export const Route = createFileRoute("/account/verify")({
  validateSearch: (search: Record<string, unknown>) => ({
    hash:
      typeof search["token_hash"] === "string" && search["token_hash"].length <= 2048
        ? search["token_hash"]
        : undefined,
    type: search["type"] === "email" || search["type"] === "recovery" ? search["type"] : undefined,
  }),
  headers: accountHeaders,
  server: { handlers: { POST: ({ request }) => handleAccountForm(request, "verify") } },
  component: VerifyAccount,
});

function VerifyAccount() {
  const { hash, type } = Route.useSearch();
  return (
    <section className="dp-section bg-background">
      <div className="mx-auto max-w-md rounded-3xl border border-border-subtle bg-card p-8">
        <h1 className="dp-h1 text-navy">
          {type === "recovery" ? "Confirm password reset" : "Verify your email"}
        </h1>
        {hash && type ? (
          <form method="post" action="/account/verify" className="mt-5">
            <input type="hidden" name="hash" value={hash} />
            <input type="hidden" name="type" value={type} />
            <Button type="submit">Continue</Button>
          </form>
        ) : (
          <Link to="/account/sign-in" className="mt-5 inline-block text-primary underline">
            Back to sign-in
          </Link>
        )}
      </div>
    </section>
  );
}
