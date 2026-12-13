// @vitest-environment jsdom
/** Offline vertical journey through Guest inquiry, Player and the Persistence Gate. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createClient, type Session } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_GUEST_STORAGE_KEY } from "pic-adapter-local-guest";
import { TERMINAL_NEMAR_UNIT_ID, TRACER_BULLET_SEED_TREATMENTS } from "pic-engine";
import { AppProviders } from "./app-providers";
import { compositionRoot } from "./composition-root";
import { resetGuestFlowFactsForTest } from "./guest-flow-facts";
import { GuestFlowRouter } from "./guest-flow-router";
import { GuestModeShell } from "./GuestModeShell";
import { fillQuestionnaireTopic, submitQuestionnaire } from "./questionnaire-test-helpers";
import * as authPath from "./promote-path";
import { createInMemoryAuthenticatedPort } from "./test-support/in-memory-authenticated-port";

async function renderHappyPathApp() {
  localStorage.setItem("pic-web.locale.v1", "en");
  const view = render(<AppProviders><GuestModeShell><GuestFlowRouter /></GuestModeShell></AppProviders>);
  await waitFor(() => {
    const start = screen.queryByRole("button", { name: "Start the questionnaire" });
    if (start && start.closest("[inert]") === null) fireEvent.click(start);
    expect(screen.queryByTestId("welcome-screen")).toBeNull();
    expect(screen.getByLabelText("List name (optional)").closest("[inert]")).toBeNull();
  });
  return view;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  localStorage.clear();
  resetGuestFlowFactsForTest();
});

it("runs Guest inquiry through Finish and promotes through mocked Auth and RepositoryPort", async () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://happy-path.fixture.invalid");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-fixture");
  resetGuestFlowFactsForTest();
  const user = { id: "happy-path-owner", email: "event-manager@example.test",
    email_confirmed_at: "2026-12-13T00:00:00Z", aud: "authenticated", app_metadata: {}, user_metadata: {},
    created_at: "2026-12-13T00:00:00Z" };
  let profileCreated = false;
  const unexpectedRequests: string[] = [];
  const noNetworkFetch: typeof fetch = vi.fn(async (input, init) => {
    if (String(input).includes("/rest/v1/profiles")) {
      if (init?.method === "POST") {
        profileCreated = true;
        return new Response(null, { status: 201 });
      }
      return Response.json(profileCreated ? [{ id: user.id }] : []);
    }
    unexpectedRequests.push(String(input));
    throw new Error("Unexpected network request in offline E2E fixture");
  });
  const client = createClient("https://happy-path.fixture.invalid", "public-fixture", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: noNetworkFetch },
  });
  const session: Session = { user, access_token: "happy-path-token", refresh_token: "fixture-refresh", expires_in: 3600,
    token_type: "bearer" };
  vi.spyOn(client.auth, "signInWithPassword").mockResolvedValue({ data: { user, session }, error: null });
  vi.spyOn(client.auth, "getUser").mockResolvedValue({ data: { user }, error: null });
  vi.spyOn(authPath, "createSupabaseBrowserClient").mockReturnValue(client);
  vi.spyOn(authPath, "ensureOwnProfile").mockResolvedValue();
  const authenticatedPort = createInMemoryAuthenticatedPort();
  const timeline = vi.spyOn(authenticatedPort, "appendTimelineEvent");
  const increment = vi.spyOn(authenticatedPort, "incrementUseCount");
  vi.spyOn(authPath, "createSupabaseRepositoryFromClient").mockReturnValue(authenticatedPort as unknown as
    ReturnType<typeof authPath.createSupabaseRepositoryFromClient>);

  const view = await renderHappyPathApp();
  const seedTreatment = TRACER_BULLET_SEED_TREATMENTS[1]!;

  fireEvent.change(screen.getByLabelText("List name (optional)"), { target: { value: "   " } });
  await waitFor(() => expect(screen.getByLabelText("Symptom name")).toBeTruthy());
  await fillQuestionnaireTopic(0, "Back Pain", "5");
  await waitFor(() => expect(screen.getByTestId("finish-symptom-addition")).toBeTruthy());
  expect(screen.queryByTestId("revealed-prior-rating")).toBeNull();
  await submitQuestionnaire();
  await waitFor(() => expect(screen.getByTestId("muscle-test-yes")).toBeTruthy());
  fireEvent.click(screen.getByTestId("muscle-test-yes"));
  await waitFor(() => expect(screen.getByTestId("confirm-group-summary")).toBeTruthy());
  fireEvent.click(screen.getByTestId("confirm-group-summary"));
  await waitFor(() => expect(screen.getByTestId("guest-flow-pick-treatment")).toBeTruthy());

  fireEvent.click(screen.getByRole("button", { name: "Open utilities" }));
  fireEvent.click(screen.getByTestId("link-to-group-toggle"));
  fireEvent.click(screen.getByTestId(`pick-treatment-${seedTreatment.id}`));
  await waitFor(() => expect(screen.getByTestId("guest-flow-player")).toBeTruthy());

  async function openPlayerUtilities(): Promise<void> {
    fireEvent.click(await screen.findByRole("button", { name: "Open Player utilities" }));
    await waitFor(() => expect(screen.getByTestId("navigation-tree-panel")).toBeTruthy());
  }

  await openPlayerUtilities();
  fireEvent.click(screen.getByTestId(`navigation-tree-jump-${TERMINAL_NEMAR_UNIT_ID}`));
  await waitFor(() => expect(screen.getByTestId("terminal-nemar-unit")).toBeTruthy());
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Player utilities" })).toBeNull());
  await openPlayerUtilities();
  await waitFor(() => expect(screen.getByTestId("navigation-tree-jump-unit-2").textContent).toContain("Skipped"));
  fireEvent.click(screen.getByTestId("navigation-tree-jump-unit-2"));
  await waitFor(() => expect(screen.getByTestId("atomic-unit-unit-2")).toBeTruthy());
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Player utilities" })).toBeNull());
  await openPlayerUtilities();
  fireEvent.click(screen.getByTestId("navigation-tree-jump-unit-3"));
  await waitFor(() => {
    expect(screen.getByTestId("atomic-unit-unit-3")).toBeTruthy();
    expect(screen.getByRole("table")).toBeTruthy();
  });
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Player utilities" })).toBeNull());
  await openPlayerUtilities();
  fireEvent.click(screen.getByTestId(`navigation-tree-jump-${TERMINAL_NEMAR_UNIT_ID}`));
  await waitFor(() => expect(screen.getByTestId("terminal-nemar-unit")).toBeTruthy());
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Player utilities" })).toBeNull());
  fireEvent.click(screen.getByTestId("terminal-nemar-no"));
  await openPlayerUtilities();
  fireEvent.click(screen.getByTestId("finish-anyway-button"));

  await waitFor(() => expect(screen.getByRole("dialog", { name: "Keep your session" })).toBeTruthy());
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "fixture-password" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in and save" }));

  await waitFor(() => {
    expect(compositionRoot.sessionEngineStore.getSnapshot().promotionStatus).toBe("succeeded");
    expect(compositionRoot.promotionRecoveryStore.getSnapshot()).toBeNull();
  });
  expect(compositionRoot.sessionEngineStore.getSnapshot().mode).toBe("authenticated");
  expect(localStorage.getItem(DEFAULT_GUEST_STORAGE_KEY)).toBeNull();
  const activeGroupId = compositionRoot.groupEngineStore.getSnapshot().activeGroupId;
  expect(activeGroupId).not.toBeNull();
  expect(await authenticatedPort.getGroup(activeGroupId!)).toMatchObject({ id: activeGroupId, name: "" });
  const treatmentEvents = timeline.mock.calls.filter(([event]) => event.log_type === "treatment_execution");
  expect(treatmentEvents).toHaveLength(1);
  expect(treatmentEvents[0]?.[0].treatment_id).toBe(seedTreatment.id);
  expect(increment).toHaveBeenCalledOnce();
  expect((await authenticatedPort.getPlayerSession(increment.mock.calls[0]![1]))?.treatment_id)
    .toBe(seedTreatment.id);
  expect(unexpectedRequests).toEqual([]);
  view.unmount();
});
