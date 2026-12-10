/**
 * Minimal Supabase REST access for the companion endpoint. Every data call carries the PERSON'S OWN
 * access token, so Row Level Security decides what the endpoint may read or write — the endpoint never
 * uses the service-role key for conversation data. SERVER ONLY.
 */

export interface SupabaseRestConfig {
  url: string;
  anonKey: string;
  fetchImpl?: typeof fetch;
}

export interface VerifiedPerson { id: string; email: string | null }

export class SupabaseRestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "SupabaseRestError";
  }
}

export function createSupabaseRest(config: SupabaseRestConfig, accessToken: string) {
  const base = config.url.replace(/\/$/, "");
  const fetchImpl = config.fetchImpl ?? fetch;
  const headers = (extra: Record<string, string> = {}) => ({
    apikey: config.anonKey,
    authorization: `Bearer ${accessToken}`,
    ...extra,
  });

  async function call(path: string, init: RequestInit, label: string): Promise<Response> {
    const response = await fetchImpl(`${base}${path}`, init);
    if (!response.ok) throw new SupabaseRestError(`${label} failed (${response.status})`, response.status);
    return response;
  }

  return {
    /** Server-verified identity; `null` when the token is missing, expired or the email is unconfirmed. */
    async verifyPerson(): Promise<VerifiedPerson | null> {
      const response = await fetchImpl(`${base}/auth/v1/user`, { headers: headers() });
      if (!response.ok) return null;
      const user = await response.json() as { id?: unknown; email?: unknown; email_confirmed_at?: unknown };
      if (typeof user.id !== "string" || !user.email_confirmed_at) return null;
      return { id: user.id, email: typeof user.email === "string" ? user.email.toLowerCase() : null };
    },

    async select<T>(table: string, query: string): Promise<T[]> {
      const response = await call(`/rest/v1/${table}?${query}`, { headers: headers() }, `select ${table}`);
      return await response.json() as T[];
    },

    async count(table: string, query: string): Promise<number> {
      const response = await call(`/rest/v1/${table}?${query}`, {
        method: "HEAD",
        headers: headers({ prefer: "count=exact" }),
      }, `count ${table}`);
      const range = response.headers.get("content-range") ?? "";
      const total = Number(range.split("/")[1]);
      if (!Number.isSafeInteger(total) || total < 0) throw new SupabaseRestError("count response was invalid", 502);
      return total;
    },

    async insert<T>(table: string, rows: Record<string, unknown>[]): Promise<T[]> {
      const response = await call(`/rest/v1/${table}`, {
        method: "POST",
        headers: headers({ "content-type": "application/json", prefer: "return=representation" }),
        body: JSON.stringify(rows),
      }, `insert ${table}`);
      return await response.json() as T[];
    },

    async update(table: string, query: string, patch: Record<string, unknown>): Promise<void> {
      await call(`/rest/v1/${table}?${query}`, {
        method: "PATCH",
        headers: headers({ "content-type": "application/json", prefer: "return=minimal" }),
        body: JSON.stringify(patch),
      }, `update ${table}`);
    },

    async upsert(table: string, row: Record<string, unknown>, onConflict: string): Promise<void> {
      await call(`/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`, {
        method: "POST",
        headers: headers({ "content-type": "application/json", prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify([row]),
      }, `upsert ${table}`);
    },

    async rpc<T>(functionName: string, args: Record<string, unknown>): Promise<T | undefined> {
      const response = await call(`/rest/v1/rpc/${encodeURIComponent(functionName)}`, {
        method: "POST",
        headers: headers({ "content-type": "application/json" }),
        body: JSON.stringify(args),
      }, `rpc ${functionName}`);
      if (response.status === 204) return undefined;
      return await response.json() as T;
    },
  };
}

export type SupabaseRest = ReturnType<typeof createSupabaseRest>;
