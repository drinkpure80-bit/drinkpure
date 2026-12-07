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
  revoke(token: string): Promise<void>;
}

export function createSupabaseAuth(url: string, key: string, transport = fetch): AuthProvider {
  async function request(path: string, body?: object, token?: string) {
    const response = await transport(new URL(`/auth/v1/${path}`, url), {
      method: body ? "POST" : "GET",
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
    async user(token) {
      const response = await request("user", undefined, token);
      if (!response) return null;
      const { id, email } = (await response.json()) as Identity;
      return id && email ? { id, email } : null;
    },
    async revoke(token) {
      await request("logout?scope=local", {}, token);
    },
  };
}

export async function activeIdentity(db: Database, auth: AuthProvider, token: string) {
  const identity = await auth.user(token);
  if (!identity) return null;
  const result = await db.query(
    "select 1 from drinkpure.staff where user_id::text = $1 and active",
    [identity.id],
  );
  return result.rows.length ? identity : null;
}
