// @vitest-environment jsdom
import { createClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  localStorage.clear();
});

it("keeps an unverified signup local until the same owner verifies and explicitly saves", async () => {
  vi.resetModules();
  localStorage.clear();
  vi.stubEnv("VITE_SUPABASE_URL", "https://registration.fixture.invalid");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-fixture");
  const path = await import("./promote-path");
  const client = createClient("https://registration.fixture.invalid", "public-fixture", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async () => { throw new Error("Unexpected network request in Auth fixture"); } },
  });
  const user = { id: "offline-signup-owner", email: "new@example.test", aud: "authenticated",
    app_metadata: {}, user_metadata: {}, created_at: "2026-12-13T00:00:00Z" };
  const signUp = vi.spyOn(client.auth, "signUp").mockResolvedValue({ data: { user, session: null }, error: null });
  const repositoryFactory = vi.spyOn(path, "createSupabaseRepositoryFromClient");
  vi.spyOn(path, "createSupabaseBrowserClient").mockReturnValue(client);
  const { compositionRoot } = await import("./composition-root");
  const result = await compositionRoot.authActions.register({
    name: "New Event Manager", email: "new@example.test", password: "fixture-password",
  }, "companion");

  expect(result).toBe("verification-pending");
  expect(signUp).toHaveBeenCalledWith(expect.objectContaining({
    email: "new@example.test", password: "fixture-password",
    options: expect.objectContaining({ emailRedirectTo: `${window.location.origin}/?auth_return=companion` }),
  }));
  expect(compositionRoot.authPresentationStore.getSnapshot().status).not.toBe("verified");
  expect(compositionRoot.sessionEngineStore.getSnapshot().mode).toBe("guest");
  expect(repositoryFactory).not.toHaveBeenCalled();
  expect(localStorage.getItem("pic:guest-repository:v1")).toBeNull();
});
