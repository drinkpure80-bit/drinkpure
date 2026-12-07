import { clearSession, getCookie, getSession, updateSession } from "@tanstack/react-start/server";
import { accountPassword, emailAddress, type AccountRole } from "@domain/accounts";
import { accountHeaders } from "@/lib/account-headers";
import { apiRequest } from "./api-client";
import { isSameOriginForm, startSession, type Session } from "./admin-auth";
import { getSessionSecret } from "./environment";

export function accountRedirect(location: string) {
  return new Response(null, { status: 303, headers: { ...accountHeaders(), Location: location } });
}

function transientCookie(kind: "google" | "recovery") {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Account sign-in is unavailable.");
  return {
    name: `drinkpure-${kind}`,
    password: secret,
    maxAge: kind === "google" ? 600 : 300,
    sessionHeader: false,
    cookie: { path: "/account", httpOnly: true, sameSite: "lax", secure: !import.meta.env.DEV },
  } satisfies Parameters<typeof getSession>[0];
}

export async function recoveryReady() {
  try {
    const settings = transientCookie("recovery");
    return (
      !!getCookie(settings.name) && !!(await getSession<{ token?: string }>(settings)).data.token
    );
  } catch {
    return false;
  }
}

export type AccountForm = "sign-in" | "sign-up" | "recover" | "reset" | "verify";
type RoleSession = Session & { role: AccountRole };

async function finish(session: RoleSession) {
  await startSession(session);
  return accountRedirect(session.role === "customer" ? "/account" : "/admin");
}

export async function googleCallback(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const settings = transientCookie("google");
    const code = params.get("code");
    const verifier = getCookie(settings.name)
      ? (await getSession<{ verifier?: string }>(settings)).data.verifier
      : undefined;
    if (!code || !verifier) return accountRedirect("/account/sign-in?message=invalid");
    await clearSession(settings);
    return await finish(
      await apiRequest<RoleSession>("/v1/account/exchange", { body: { code, verifier } }),
    );
  } catch {
    return accountRedirect("/account/sign-in?message=invalid");
  }
}

function base64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export async function handleAccountForm(request: Request, mode: AccountForm) {
  if (!isSameOriginForm(request))
    return new Response("Forbidden", { status: 403, headers: accountHeaders() });
  const form = await request.formData().catch(() => null);
  const retry = mode === "verify" ? "sign-in" : mode;
  if (!form) return accountRedirect(`/account/${retry}?message=invalid`);
  try {
    if (mode === "sign-in" && form.get("intent") === "google") {
      const settings = transientCookie("google");
      const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
      const challenge = base64Url(
        new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))),
      );
      const result = await apiRequest<{ url: string }>("/v1/account/google", {
        body: { challenge },
      });
      await updateSession(settings, { verifier });
      return accountRedirect(result.url);
    }

    if (mode === "verify") {
      const hash = form.get("hash");
      const type = form.get("type");
      if (typeof hash !== "string" || !hash || (type !== "email" && type !== "recovery")) {
        return accountRedirect("/account/sign-in?message=invalid");
      }
      if (type === "recovery") {
        const settings = transientCookie("recovery");
        const { access_token: token } = await apiRequest<{ access_token: string }>(
          "/v1/account/verify",
          { body: { hash, type } },
        );
        await updateSession(settings, { token });
        return accountRedirect("/account/reset");
      }
      return await finish(
        await apiRequest<RoleSession>("/v1/account/verify", { body: { hash, type } }),
      );
    }

    const password = form.get("password");
    if (mode === "reset") {
      if (!accountPassword.safeParse(password).success)
        return accountRedirect("/account/reset?message=invalid");
      const settings = transientCookie("recovery");
      const token = getCookie(settings.name)
        ? (await getSession<{ token?: string }>(settings)).data.token
        : undefined;
      if (!token) return accountRedirect("/account/recover?message=invalid");
      await apiRequest("/v1/account/reset", { token, body: { password } });
      await clearSession(settings);
      return accountRedirect("/account/sign-in?message=reset");
    }

    const email = emailAddress.safeParse(form.get("email"));
    if (!email.success) return accountRedirect(`/account/${retry}?message=invalid`);
    if (mode === "recover") {
      await apiRequest("/v1/account/recover", { body: { email: email.data } });
      return accountRedirect("/account/recover?message=sent");
    }
    if (typeof password !== "string" || !password || password.length > 256) {
      return accountRedirect(`/account/${retry}?message=invalid`);
    }
    if (mode === "sign-up") {
      if (!accountPassword.safeParse(password).success)
        return accountRedirect("/account/sign-up?message=invalid");
      await apiRequest("/v1/account/sign-up", { body: { email: email.data, password } });
      return accountRedirect("/account/sign-up?message=sent");
    }
    return await finish(
      await apiRequest<RoleSession>("/v1/account/sign-in", {
        body: { email: email.data, password },
      }),
    );
  } catch (error) {
    const status =
      typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 503;
    const message =
      status === 401 || status === 400 ? "invalid" : status === 429 ? "limited" : "unavailable";
    return accountRedirect(`/account/${retry}?message=${message}`);
  }
}
