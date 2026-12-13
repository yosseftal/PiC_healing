// @vitest-environment jsdom
import { createClient, type AuthChangeEvent, type Session } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";
import { createAuthLifecycle } from "./auth-lifecycle";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  localStorage.clear();
});

it("suspends the restored owner on sign-out and rejects a different owner without network access", async () => {
  const client = createClient("https://identity.fixture.invalid", "public-fixture", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async () => { throw new Error("Unexpected network request in Auth fixture"); } },
  });
  const owner = { id: "returning-owner", email: "returning@example.test", email_confirmed_at: "2026-12-13T00:00:00Z",
    app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "2026-12-13T00:00:00Z" };
  const session: Session = { user: owner, access_token: "owner-token", refresh_token: "fixture-refresh",
    expires_in: 3600, token_type: "bearer" };
  vi.spyOn(client.auth, "getUser").mockImplementation(async () => ({ data: { user: owner }, error: null }));
  let notify!: (event: AuthChangeEvent, next: Session | null) => void;
  vi.spyOn(client.auth, "onAuthStateChange").mockImplementation((callback) => {
    notify = callback;
    return { data: { subscription: { id: "identity-fixture", callback, unsubscribe: vi.fn() } } };
  });
  const invalidate = vi.fn();
  const lifecycle = createAuthLifecycle(() => client, invalidate);
  lifecycle.bind(owner.id);
  const release = lifecycle.start();

  notify("INITIAL_SESSION", session);
  await vi.waitFor(() => expect(lifecycle.store.getSnapshot().status).toBe("verified"));
  invalidate.mockClear();
  notify("SIGNED_OUT", null);
  expect(invalidate).toHaveBeenCalledOnce();
  expect(lifecycle.store.getSnapshot().status).toBe("reauthenticate");

  vi.spyOn(client.auth, "getUser").mockResolvedValue({ data: { user: { ...owner, id: "other-owner" } }, error: null });
  notify("SIGNED_IN", { ...session, user: { ...owner, id: "other-owner" } });
  await vi.waitFor(() => expect(lifecycle.store.getSnapshot().status).toBe("reauthenticate"));
  expect(lifecycle.store.getSnapshot().owner).toBe(owner.id);
  release();
});
