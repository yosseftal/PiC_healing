// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { createClient, type AuthChangeEvent, type Session, type SupabaseClient } from "@supabase/supabase-js";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("./companion/CompanionScreen", async () => {
  const react = await vi.importActual<typeof import("react")>("react");
  return {
    CompanionScreen: ({ authControl }: { authControl?: ReactNode }) => {
      const [draft, setDraft] = react.useState("");
      return <main data-testid="companion-route"><label>Companion mock draft
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
      </label>{authControl}</main>;
    },
  };
});

const user = {
  id: "auth-control-owner", email: "event-manager@example.com", email_confirmed_at: "2026-12-13T00:00:00Z",
  app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "2026-12-13T00:00:00Z",
};
const session: Session = {
  user, access_token: "auth-control-token", refresh_token: "fixture-refresh-token", expires_in: 3600,
  token_type: "bearer",
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

let clientSequence = 0;
async function mountApp(
  url: string,
  initialSession: Session | null = null,
  getUser?: () => ReturnType<SupabaseClient["auth"]["getUser"]>,
  callbackFetch?: typeof fetch,
) {
  vi.resetModules();
  localStorage.clear();
  localStorage.setItem("pic-web.locale.v1", "he");
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth-control.invalid");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-fixture");
  window.history.replaceState(null, "", url);
  const path = await import("./promote-path");
  const client = createClient("https://auth-control.invalid", "public-fixture", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: Boolean(callbackFetch),
      storageKey: `auth-control-test-${++clientSequence}` },
    global: callbackFetch ? { fetch: callbackFetch } : undefined,
  });
  vi.spyOn(client.auth, "getUser").mockImplementation(getUser ?? (async () => ({ data: { user }, error: null })));
  const signedIn = vi.spyOn(client.auth, "signInWithPassword").mockResolvedValue({
    data: { user, session }, error: null,
  });
  const registered = vi.spyOn(client.auth, "signUp").mockResolvedValue({
    data: { user, session: null }, error: null,
  });
  const resent = vi.spyOn(client.auth, "resend").mockResolvedValue({
    data: { user: null, session: null }, error: null,
  });
  let notifyAuth!: (event: AuthChangeEvent, next: Session | null) => void;
  const signedOut = vi.spyOn(client.auth, "signOut").mockImplementation(async () => {
    notifyAuth("SIGNED_OUT", null);
    return { error: null };
  });
  if (callbackFetch) {
    const subscribe = client.auth.onAuthStateChange.bind(client.auth);
    vi.spyOn(client.auth, "onAuthStateChange").mockImplementation((callback) => subscribe(callback));
  } else {
    vi.spyOn(client.auth, "onAuthStateChange").mockImplementation((callback) => {
      notifyAuth = callback;
      return { data: { subscription: { id: "auth-control", callback, unsubscribe: vi.fn() } } };
    });
  }
  vi.spyOn(path, "createSupabaseBrowserClient").mockReturnValue(client);
  const { App } = await import("./App");
  const view = await import("@testing-library/react").then(({ render }) => render(<App />));
  if (!callbackFetch) await act(async () => { notifyAuth("INITIAL_SESSION", initialSession); });
  return { client, signedIn, registered, resent, signedOut, notifyAuth, view };
}

it("keeps the same Auth Control across Main App and Companion routes", async () => {
  const f = await mountApp("/");

  expect(await screen.findByRole("button", { name: "התחברות / הרשמה" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "התחברות / הרשמה" }).closest(".pic-therapeutic-frame__header"))
    .toBeTruthy();
  window.location.hash = "#companion";
  await waitFor(() => expect(screen.getByTestId("companion-route")).toBeTruthy());
  expect(screen.getByRole("button", { name: "התחברות / הרשמה" })).toBeTruthy();

  f.view.unmount();
}, 10_000);

it("signs in through the shared dialog and shows the verified email and sign-out action", async () => {
  const f = await mountApp("/#companion");

  fireEvent.click(await screen.findByRole("button", { name: "התחברות / הרשמה" }));
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/#companion");
  fireEvent.change(screen.getByLabelText("כתובת אימייל"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText("סיסמה"), { target: { value: "fixture-password" } });
  fireEvent.click(screen.getByRole("button", { name: "התחברות" }));

  expect(await screen.findByText(user.email)).toBeTruthy();
  expect(screen.getByRole("button", { name: "התנתקות" })).toBeTruthy();
  expect(f.signedIn).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "התנתקות" }));
  await waitFor(() => expect(f.signedOut).toHaveBeenCalledOnce());
  expect(await screen.findByRole("button", { name: "התחברות / הרשמה" })).toBeTruthy();
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/#companion");

  f.view.unmount();
});

it("suspends Auth before sign-out settles and keeps the Companion route", async () => {
  const f = await mountApp("/#companion", session);
  await screen.findByText(user.email);
  let finishSignOut!: () => void;
  const signOutRequest = new Promise<void>((resolve) => { finishSignOut = resolve; });
  f.signedOut.mockImplementationOnce(async () => {
    await signOutRequest;
    f.notifyAuth("SIGNED_OUT", null);
    return { error: null };
  });

  fireEvent.click(screen.getByRole("button", { name: "התנתקות" }));

  expect(await screen.findByRole("button", { name: "התחברות / הרשמה" })).toBeTruthy();
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/#companion");
  finishSignOut();
  await waitFor(() => expect(f.signedOut).toHaveBeenCalledOnce());
  f.view.unmount();
});

it("suspends Auth on the Main route without replacing the current flow", async () => {
  const f = await mountApp("/", session);
  expect(await screen.findByText(user.email)).toBeTruthy();
  const before = screen.getByTestId("welcome-screen");

  fireEvent.click(screen.getByRole("button", { name: "התנתקות" }));

  expect(await screen.findByRole("button", { name: "התחברות / הרשמה" })).toBeTruthy();
  expect(screen.getByTestId("welcome-screen")).toBe(before);
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/");
  f.view.unmount();
});

it("keeps a safe reauthentication prompt when the Supabase sign-out request fails", async () => {
  const f = await mountApp("/#companion", session);
  await screen.findByText(user.email);
  f.signedOut.mockRejectedValueOnce(new Error("fixture transport detail"));

  fireEvent.click(screen.getByRole("button", { name: "התנתקות" }));

  expect(await screen.findByRole("dialog")).toBeTruthy();
  expect(screen.getByRole("alert").textContent).not.toContain("fixture transport detail");
  expect(screen.queryByRole("button", { name: "התנתקות" })).toBeNull();
  expect(window.location.pathname + window.location.search + window.location.hash).toBe("/#companion");
  f.view.unmount();
});

it("registers with a same-origin callback and route intent", async () => {
  const f = await mountApp("/#companion");

  fireEvent.click(await screen.findByRole("button", { name: "התחברות / הרשמה" }));
  fireEvent.click(screen.getByRole("button", { name: "יצירת חשבון" }));
  fireEvent.change(screen.getByLabelText("שם"), { target: { value: "Event Manager" } });
  fireEvent.change(screen.getByLabelText("כתובת אימייל"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText("סיסמה"), { target: { value: "fixture-password" } });
  fireEvent.click(screen.getByRole("button", { name: "הרשמה" }));

  await waitFor(() => expect(f.registered).toHaveBeenCalledOnce());
  expect(f.registered.mock.calls[0]?.[0].options?.emailRedirectTo)
    .toBe(`${window.location.origin}/?auth_return=companion`);
  expect(await screen.findByText("החשבון נוצר. יש לבדוק באימייל את קישור האימות.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "שליחת קישור אימות נוסף" }));
  await waitFor(() => expect(f.resent).toHaveBeenCalledWith({ type: "signup", email: user.email }));

  f.view.unmount();
});

it("shows expired verification feedback and restores the requested route without raw provider text", async () => {
  const f = await mountApp("/?auth_return=companion&error_code=otp_expired");

  expect(await screen.findByTestId("companion-route")).toBeTruthy();
  expect((await screen.findByRole("alert")).textContent).toContain("קישור האימות פג או אינו תקף");
  await waitFor(() => expect(window.location.pathname + window.location.search + window.location.hash)
    .toBe("/#companion"));

  f.view.unmount();
});

it("restores a verification callback only after identity verifies, then cleans the callback URL", async () => {
  let finishVerification!: (response: Response) => void;
  const verification = new Promise<Response>((resolve) => { finishVerification = resolve; });
  const callbackFetch: typeof fetch = async (input) => {
    if (String(input).includes("/auth/v1/user")) return verification;
    throw new Error(`Unexpected Supabase request: ${String(input)}`);
  };
  const f = await mountApp(
    "/?auth_return=companion#access_token=fixture-access-token" +
      "&refresh_token=fixture-refresh-token&expires_in=3600&token_type=bearer&type=signup",
    null,
    undefined,
    callbackFetch,
  );

  expect(screen.getByTestId("welcome-screen")).toBeTruthy();
  expect(window.location.hash).toContain("access_token=fixture-access-token");
  finishVerification(Response.json(user));

  expect(await screen.findByTestId("companion-route")).toBeTruthy();
  await waitFor(() => expect(window.location.pathname + window.location.search + window.location.hash)
    .toBe("/#companion"));

  f.view.unmount();
});

it("preserves the Companion composer through same-owner token refresh", async () => {
  const f = await mountApp("/#companion", session);
  const composer = await screen.findByLabelText("Companion mock draft");
  fireEvent.change(composer, { target: { value: "unsent Companion draft" } });

  await act(async () => {
    f.notifyAuth("TOKEN_REFRESHED", { ...session, access_token: "rotated-auth-control-token" });
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(screen.getByLabelText("Companion mock draft")).toHaveProperty("value", "unsent Companion draft");
  f.view.unmount();
});
