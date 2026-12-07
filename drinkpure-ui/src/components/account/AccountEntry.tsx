import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";

type Mode = "sign-in" | "sign-up" | "recover" | "reset";
const labels = {
  "sign-in": {
    heading: "Sign in to DrinkPure",
    submit: "Sign in",
    text: "View your company’s water orders, deliveries, and bills.",
  },
  "sign-up": {
    heading: "Create your account",
    submit: "Create account",
    text: "Use your work email to help us connect you to your company.",
  },
  recover: {
    heading: "Forgot your password?",
    submit: "Send reset link",
    text: "Enter the email address you use for DrinkPure.",
  },
  reset: {
    heading: "Set a new password",
    submit: "Save password",
    text: "Use at least 12 characters.",
  },
};

export function AccountEntry({
  mode,
  message,
  resetReady = true,
}: {
  mode: Mode;
  message?: string | undefined;
  resetReady?: boolean;
}) {
  const content = labels[mode];
  const feedback =
    message === "sent"
      ? "If this email is eligible, you’ll receive a link shortly. Check your inbox and spam folder."
      : message === "reset"
        ? "Your password has been updated. Sign in with your new password."
        : message === "invalid"
          ? "Check your details or request a new email link."
          : message === "limited"
            ? "Too many attempts. Wait a moment and try again."
            : message === "unavailable"
              ? "Sign-in is temporarily unavailable. Try again shortly."
              : "";
  const canUseGoogle = mode === "sign-in" || mode === "sign-up";
  return (
    <section className="dp-section bg-background">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-3xl border border-border-subtle bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-4 inline-flex rounded-xl bg-brand-tint p-3 text-primary">
            <Mail aria-hidden="true" />
          </div>
          <h1 className="dp-h1 text-navy">{content.heading}</h1>
          <p className="mt-2 text-sm text-ink-secondary">{content.text}</p>
          {feedback && (
            <p
              className="mt-4 rounded-xl bg-brand-tint p-3 text-sm text-foreground"
              role={message === "sent" || message === "reset" ? "status" : "alert"}
            >
              {feedback}
            </p>
          )}
          {mode === "reset" && !resetReady ? (
            <Link
              className="mt-5 inline-block text-sm text-primary underline"
              to="/account/recover"
            >
              Request a new reset link
            </Link>
          ) : (
            <form className="mt-6 grid gap-4" method="post" action={`/account/${mode}`}>
              {mode !== "reset" && (
                <label className="grid gap-2 text-sm font-medium">
                  Email address
                  <input
                    className="rounded-xl border border-border bg-background p-3"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>
              )}
              {mode !== "recover" && (
                <label className="grid gap-2 text-sm font-medium">
                  {mode === "reset" ? "New password" : "Password"}
                  <input
                    className="rounded-xl border border-border bg-background p-3"
                    name="password"
                    type="password"
                    autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                    minLength={mode === "sign-in" ? undefined : 12}
                    maxLength={mode === "sign-in" ? 256 : 72}
                    required
                  />
                </label>
              )}
              {mode === "sign-up" && (
                <p className="text-xs text-ink-secondary">Use at least 12 characters.</p>
              )}
              <Button type="submit">
                {content.submit}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </form>
          )}
          {canUseGoogle && (
            <form method="post" action="/account/sign-in" className="mt-3">
              <Button
                type="submit"
                className="w-full"
                variant="outline"
                name="intent"
                value="google"
              >
                Continue with Google
              </Button>
            </form>
          )}
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-primary">
            {mode === "sign-in" ? (
              <>
                <Link to="/account/sign-up" className="underline">
                  Create an account
                </Link>
                <Link to="/account/recover" className="underline">
                  Forgot password?
                </Link>
                <Link to="/admin/sign-in" className="underline">
                  Staff sign-in
                </Link>
              </>
            ) : (
              <Link to="/account/sign-in" className="underline">
                Back to sign-in
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
