import { redirect } from "@tanstack/react-router";
import { clearSession, getCookie, getSession, updateSession } from "@tanstack/react-start/server";
import { apiRequest, ApiError } from "./api-client";

const sessionName = "drinkpure-session";
type Session = { access_token: string; refresh_token: string; expires_in: number };
type StoredSession = { access: string; refresh: string; expiresAt: number };

function cookieSettings() {
  const secret = process.env["DRINKPURE_SESSION_SECRET"];
  if (!secret || secret.length < 32) return null;
  return {
    name: sessionName,
    password: secret,
    maxAge: 8 * 60 * 60,
    sessionHeader: false,
    cookie: { path: "/", httpOnly: true, sameSite: "strict", secure: !import.meta.env.DEV },
  } satisfies Parameters<typeof getSession>[0];
}

async function storeSession(
  settings: NonNullable<ReturnType<typeof cookieSettings>>,
  session: Session,
) {
  await updateSession<StoredSession>(settings, {
    access: session.access_token,
    refresh: session.refresh_token,
    expiresAt: Math.floor(Date.now() / 1000) + session.expires_in,
  });
  return session.access_token;
}

async function adminToken() {
  const settings = cookieSettings();
  if (!settings || !getCookie(sessionName)) return null;
  const { data } = await getSession<Partial<StoredSession>>(settings);
  if (!data.access || !data.refresh || !data.expiresAt) return null;
  if (data.expiresAt > Date.now() / 1000 + 45) return data.access;
  try {
    return await storeSession(
      settings,
      await apiRequest<Session>("/v1/auth/refresh", { body: { token: data.refresh } }),
    );
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) throw error;
    await clearSession(settings);
    return null;
  }
}

export async function adminRequest<T>(path: string, body?: object) {
  try {
    const token = await adminToken();
    if (!token) throw redirect({ to: "/admin/sign-in" });
    return await apiRequest<T>(path, { token, ...(body ? { body } : {}) });
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      const settings = cookieSettings();
      if (settings) await clearSession(settings);
      throw redirect({ to: "/admin/sign-in" });
    }
    throw error;
  }
}

export async function hasAdminSession() {
  try {
    const token = await adminToken();
    if (!token) return false;
    await apiRequest("/v1/auth/me", { token });
    return true;
  } catch {
    return false;
  }
}

export async function signInAdmin(email: string, password: string) {
  const settings = cookieSettings();
  if (!settings) return "unavailable";
  try {
    const session = await apiRequest<Session>("/v1/auth/sign-in", { body: { email, password } });
    await clearSession(settings);
    await storeSession(settings, session);
    return "success";
  } catch (error) {
    return error instanceof ApiError && error.statusCode === 401 ? "invalid" : "unavailable";
  }
}

export async function signOutAdmin() {
  const settings = cookieSettings();
  if (!settings) return;
  try {
    const token = await adminToken();
    if (token) await apiRequest("/v1/auth/sign-out", { token, body: {} });
  } finally {
    await clearSession(settings);
  }
}

export function isSameOriginForm(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}
