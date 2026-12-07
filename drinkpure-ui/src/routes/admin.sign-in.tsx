import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import waterArtwork from "@/assets/admin-login-water.jpg";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/DrinkPureUI";
import { Input } from "@/components/ui/input";
import { getAdminAccess } from "@/lib/admin-session";
import { isSameOriginForm, signInAdmin } from "@/server/admin-auth";

interface AdminSignInSearch {
  error?: "invalid" | "unavailable";
}

export const Route = createFileRoute("/admin/sign-in")({
  validateSearch: (search: Record<string, unknown>): AdminSignInSearch => {
    const error = search["error"];
    return error === "invalid" || error === "unavailable" ? { error } : {};
  },
  beforeLoad: async () => {
    if (await getAdminAccess()) throw redirect({ to: "/admin" });
  },
  headers: () => ({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  }),
  head: () => ({ meta: [{ title: "Admin Login | DrinkPure" }] }),
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginForm(request)) return new Response("Forbidden", { status: 403 });

        const form = await request.formData().catch(() => null);
        const email = form?.get("email");
        const password = form?.get("password");
        const result =
          typeof email === "string" &&
          email.length <= 254 &&
          typeof password === "string" &&
          password.length > 0 &&
          password.length <= 256
            ? await signInAdmin(email, password)
            : "invalid";

        return new Response(null, {
          status: 303,
          headers: {
            "Cache-Control": "private, no-store",
            Location: result === "success" ? "/admin" : `/admin/sign-in?error=${result}`,
          },
        });
      },
    },
  },
  component: AdminSignInPage,
});

function AdminSignInPage() {
  const { error } = Route.useSearch();
  const [showPassword, setShowPassword] = useState(false);
  const PasswordIcon = showPassword ? EyeOff : Eye;

  return (
    <section className="admin-login-page" aria-labelledby="admin-sign-in-title">
      <div className="admin-login-shell">
        <div className="admin-login-art">
          <img src={waterArtwork} alt="" width={1000} height={1250} fetchPriority="high" />
        </div>

        <div className="admin-login-content">
          <BrandLogo />

          <div className="admin-login-form-panel">
            <div className="admin-login-heading">
              <h1 id="admin-sign-in-title">Admin login</h1>
              <p>Sign in to manage your DrinkPure operations.</p>
            </div>

            {error && (
              <p role="alert" className="admin-login-error">
                {error === "invalid"
                  ? "The email or password is incorrect."
                  : "Admin sign-in is unavailable."}
              </p>
            )}

            <form method="post" action="/admin/sign-in" className="admin-login-form">
              <div className="admin-login-field">
                <label htmlFor="admin-email">Email address</label>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  maxLength={254}
                  required
                  className="admin-login-input"
                />
              </div>
              <div className="admin-login-field">
                <label htmlFor="admin-password">Password</label>
                <div className="admin-login-password">
                  <Input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    maxLength={256}
                    required
                    className="admin-login-input"
                  />
                  <button
                    type="button"
                    className="admin-login-password-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-controls="admin-password"
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    <PasswordIcon className="size-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <Button type="submit" className="admin-login-submit">
                Sign in
              </Button>
            </form>
          </div>

          <Link to="/" className="admin-login-back">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to website
          </Link>
        </div>
      </div>
    </section>
  );
}
