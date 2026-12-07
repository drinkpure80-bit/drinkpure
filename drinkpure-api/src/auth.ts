import type { StaffRole } from "./domain/accounts.ts";
import type { Database } from "./database.ts";

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface Identity {
  id: string;
  email: string;
}

export interface AuthProvider {
  password(email: string, password: string): Promise<AuthSession | null>;
  refresh(token: string): Promise<AuthSession | null>;
  user(token: string): Promise<Identity | null>;
  startGoogle?(challenge: string, callback: string): string;
  exchange?(code: string, verifier: string): Promise<AuthSession | null>;
  signup?(email: string, password: string): Promise<void>;
  recover?(email: string): Promise<void>;
  verify?(hash: string, type: "email" | "recovery"): Promise<AuthSession | null>;
  updatePassword?(token: string, password: string): Promise<boolean>;
  revoke(token: string): Promise<void>;
}

export function createSupabaseAuth(url: string, key: string, transport = fetch): AuthProvider {
  async function request(path: string, body?: object, token?: string, method = body ? "POST" : "GET") {
    const response = await transport(new URL(`/auth/v1/${path}`, url), {
      method,
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(8_000),
    });
    if ([400, 401, 403, 422].includes(response.status)) return null;
    if (!response.ok) throw new Error(`Supabase Auth returned ${response.status}`);
    return response;
  }

  async function session(path: string, body: object): Promise<AuthSession | null> {
    const response = await request(path, body);
    if (!response) return null;
    const { access_token, refresh_token, expires_in } = (await response.json()) as AuthSession;
    if (!access_token || !refresh_token || !Number.isFinite(expires_in))
      throw new Error("Invalid authentication response.");
    return { access_token, refresh_token, expires_in };
  }

  return {
    password: (email, password) => session("token?grant_type=password", { email, password }),
    refresh: (token) => session("token?grant_type=refresh_token", { refresh_token: token }),
    startGoogle(challenge, callback) {
      const target = new URL("/auth/v1/authorize", url);
      target.search = new URLSearchParams({
        provider: "google", redirect_to: callback, code_challenge: challenge, code_challenge_method: "s256",
      }).toString();
      return target.toString();
    },
    exchange: (code, verifier) => session("token?grant_type=pkce", { auth_code: code, code_verifier: verifier }),
    async signup(email, password) { await request("signup", { email, password }); },
    async recover(email) { await request("recover", { email }); },
    verify: (hash, type) => session("verify", { token_hash: hash, type }),
    async updatePassword(token, password) { return !!await request("user", { password }, token, "PUT"); },
    async user(token) {
      const response = await request("user", undefined, token);
      if (!response) return null;
      const { id, email, email_confirmed_at } = (await response.json()) as Identity & { email_confirmed_at?: string };
      return id && email && email_confirmed_at ? { id, email } : null;
    },
    async revoke(token) {
      await request("logout?scope=local", {}, token);
    },
  };
}

export async function activeIdentity(db: Database, auth: AuthProvider, token: string) {
  const identity = await auth.user(token);
  if (!identity) return null;
  const role = await staffRole(db, identity.id);
  return role ? { ...identity, role } : null;
}

export async function staffRole(db: Database, userId: string) {
  const { rows } = await db.query<{ role: StaffRole }>(
    "select role from drinkpure.staff where user_id = $1 and active",
    [userId],
  );
  return rows[0]?.role ?? null;
}
