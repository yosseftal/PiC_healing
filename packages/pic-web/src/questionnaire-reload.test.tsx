// @vitest-environment jsdom
import { createElement } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { showQuestionnairePhase } from "./questionnaire-test-helpers";
import { createClient } from "@supabase/supabase-js";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllEnvs(); localStorage.clear(); sessionStorage.clear(); });
async function boot() {
  localStorage.setItem("pic-web.locale.v1", "en");
  const root = (await import("./composition-root")).compositionRoot;
  const { App } = await import("./App");
  const view = render(createElement(App));
  const start = screen.queryByTestId("welcome-start");
  if (start) fireEvent.click(start);
  await waitFor(() => expect(screen.queryByTestId("welcome-screen")).toBeNull());
  return { root, view };
}
for (const location of ["group-summary", "pick-treatment"] as const) {
  it(`rejects an editable retained ${location} target before the actual joint answer`, async () => {
    vi.resetModules();
    const first = await boot();
    fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Actual unanswered topic" } });
    await showQuestionnairePhase("rating");
    fireEvent.click(screen.getByRole("button", { name: "4" }));
    fireEvent.click(screen.getByTestId("finish-symptom-addition"));
    await screen.findByRole("button", { name: "No" });
    const id = first.root.groupEngineStore.getSnapshot().activeGroupId!;
    const before = (await first.root.groupEngineActions.getGroup(id))!;
    first.view.unmount();
    sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
      schemaVersion: 1, generation: 0, owner: null, groupId: id,
      fields: { title: "retained", rows: before.symptoms, attempted: false, revising: false },
      location, returnLocation: "create-group", focus: null, advisory: false,
      advisoryDismissed: false, returnAdvisory: false,
    }));
    vi.resetModules();
    const second = await boot();
    expect(second.root.questionnaireNavigation.store.getSnapshot().location).toBeNull();
    await screen.findByRole("button", { name: "No" });
    expect(screen.queryByTestId("confirm-group-summary")).toBeNull();
    expect(screen.queryByTestId("guest-flow-pick-treatment")).toBeNull();
    expect(await second.root.groupEngineActions.getGroup(id)).toEqual(before);
  }, 15_000);
}

it("rejects a retained membership revision without a group", async () => {
  vi.resetModules();
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
    schemaVersion: 1, generation: 0, owner: null, groupId: null,
    fields: { title: "Impossible revision", rows: [{ id: "row", name: "Orphan", polarity: "negative", intensity: 3 }],
      attempted: false, revising: true },
    location: "create-group", returnLocation: "create-group", focus: null,
    advisory: false, advisoryDismissed: false, returnAdvisory: false,
  }));
  const { root } = await boot();
  expect(screen.queryByTestId("questionnaire-readonly-recovery")).toBeNull();
  expect(screen.getByLabelText("Symptom name")).toHaveProperty("value", "");
  expect(root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});
it("migrates version 1 Guest fields to unconfirmed Listing without creating a group", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Pending before reload" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "7" }));
  const retained = JSON.parse(sessionStorage.getItem("pic-web.questionnaire.v1")!);
  retained.schemaVersion = 1;
  delete retained.phase;
  delete retained.confirmedMembership;
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify(retained));
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  expect(screen.getByLabelText("Symptom name")).toHaveProperty("value", "Pending before reload");
  expect(screen.queryByLabelText("Polarity")).toBeNull();
  expect(second.root.questionnaire.store.getSnapshot().rows[0]?.intensity).toBe(7);
  await showQuestionnairePhase("rating");
  expect(screen.getByRole("button", { name: "7" }).getAttribute("aria-pressed")).toBe("true");
  expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

for (const phase of ["listing", "priority"] as const) {
  it(`resumes an unsubmitted Guest draft in ${phase} after reload`, async () => {
    vi.resetModules();
    const first = await boot();
    fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: `Retained ${phase}` } });
    if (phase === "priority") await showQuestionnairePhase("priority");
    const rows = first.root.questionnaire.store.getSnapshot().rows;
    first.view.unmount(); vi.resetModules();
    const second = await boot();
    expect(second.root.questionnaire.store.getSnapshot().phase).toBe(phase);
    expect(second.root.questionnaire.store.getSnapshot().rows).toEqual(rows);
    expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
  });
}

it("falls back to Priority when retained Rating has unconfirmed membership", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Retained response" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "7" }));
  const retained = JSON.parse(sessionStorage.getItem("pic-web.questionnaire.v1")!);
  retained.confirmedMembership = null;
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify(retained));
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  expect(second.root.questionnaire.store.getSnapshot().phase).toBe("priority");
  expect(second.root.questionnaire.store.getSnapshot().rows).toEqual(retained.fields.rows);
  expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

it("migrates exact version 1 row values including historical zero and leaves unrelated storage intact", async () => {
  vi.resetModules();
  const rows = [
    { id: "second", name: "Second", polarity: "positive", intensity: 0 },
    { id: "first", name: "First", polarity: "negative", intensity: 10 },
  ];
  sessionStorage.setItem("unrelated", "keep");
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
    schemaVersion: 1, generation: 0, owner: null, groupId: null,
    fields: { title: "Exact title", rows, revising: false, attempted: false },
    location: "create-group", returnLocation: "create-group", focus: null,
    advisory: false, advisoryDismissed: false, returnAdvisory: false,
  }));
  const { root } = await boot();
  expect(root.questionnaire.store.getSnapshot()).toMatchObject({
    title: "Exact title", rows, phase: "listing", confirmedMembership: null,
  });
  expect(sessionStorage.getItem("unrelated")).toBe("keep");
  await showQuestionnairePhase("rating");
  const write = vi.spyOn(root.repositoryPort.getProvider(), "saveGroup");
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  expect(write).not.toHaveBeenCalled();
  expect(root.questionnaire.store.getSnapshot().rows).toEqual(rows);
});

it("falls back to Listing for an empty retained Rating without inventing rows", async () => {
  vi.resetModules();
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
    schemaVersion: 2, phase: "rating", confirmedMembership: [], generation: 0, owner: null, groupId: null,
    fields: { title: "Empty", rows: [], revising: false, attempted: false },
    location: "create-group", returnLocation: "create-group", focus: null,
    advisory: false, advisoryDismissed: false, returnAdvisory: false,
  }));
  const { root } = await boot();
  expect(root.questionnaire.store.getSnapshot()).toMatchObject({ phase: "listing", title: "Empty", rows: [] });
  expect(root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

it("does not restore a version 2 attempted draft as editable or replay its mutation", async () => {
  vi.resetModules();
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
    schemaVersion: 2, phase: "rating", confirmedMembership: ["row"], generation: 0, owner: null, groupId: null,
    fields: { title: "Uncertain", rows: [{ id: "row", name: "Retained", polarity: "positive", intensity: 4 }],
      revising: false, attempted: true },
    location: "create-group", returnLocation: "create-group", focus: null,
    advisory: false, advisoryDismissed: false, returnAdvisory: false,
  }));
  const { root } = await boot();
  const write = vi.spyOn(root.repositoryPort.getProvider(), "saveGroup");
  await screen.findByTestId("questionnaire-readonly-recovery");
  await act(async () => expect(await root.questionnaire.actionsFor(0).finish()).toBe(false));
  expect(write).not.toHaveBeenCalled();
  expect(root.questionnaire.store.getSnapshot().rows[0]?.intensity).toBe(4);
});

it("resumes an unsubmitted Guest draft in Rating after reload", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Retained rating" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "7" }));
  const rows = first.root.questionnaire.store.getSnapshot().rows;
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  expect(second.root.questionnaire.store.getSnapshot().phase).toBe("rating");
  expect(second.root.questionnaire.store.getSnapshot().rows).toEqual(rows);
  expect(screen.getByRole("button", { name: "7" }).getAttribute("aria-pressed")).toBe("true");
  expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

it("returns from reloaded preparation to the retained Listing input and logical focus", async () => {
  vi.resetModules();
  const first = await boot();
  const input = screen.getByLabelText("Symptom name");
  fireEvent.change(input, { target: { value: "Help return" } });
  input.focus();
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  await screen.findByTestId("questionnaire-preparation");
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  await screen.findByTestId("questionnaire-preparation");
  fireEvent.click(screen.getByRole("button", { name: "Return to questionnaire" }));
  await waitFor(() => expect(screen.getByLabelText("Symptom name")).toHaveProperty("value", "Help return"));
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Symptom name")));
  expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

it("restores the focused Rating control on direct reload", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Focused" } });
  await showQuestionnairePhase("rating");
  const score = screen.getByRole("button", { name: "7" });
  fireEvent.click(score);
  score.focus();
  first.view.unmount(); vi.resetModules();
  await boot();
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "7" })));
});

it("reopens the guide after reload and returns to the retained questionnaire", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Guide return" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "Open utilities" }));
  fireEvent.click(screen.getByTestId("education-guide-trigger"));
  await screen.findByTestId("education-guide");
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  await screen.findByTestId("education-guide");
  fireEvent.click(screen.getByRole("button", { name: /^Return$/ }));
  await waitFor(() => expect(second.root.questionnaire.store.getSnapshot().phase).toBe("rating"));
  expect(second.root.questionnaire.store.getSnapshot().rows[0]?.name).toBe("Guide return");
});

it("keeps saved Guest records on their existing recovery path", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Saved Guest topic" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "4" }));
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  fireEvent.click(await screen.findByTestId("muscle-test-no"));
  await screen.findByTestId("split-advisory");
  const id = first.root.groupEngineStore.getSnapshot().activeGroupId!;
  const before = await first.root.groupEngineActions.getGroup(id);
  first.view.unmount(); vi.resetModules();
  const second = await boot();
  await screen.findByTestId("split-advisory");
  expect(screen.queryByTestId("questionnaire-readonly-recovery")).toBeNull();
  expect(await second.root.groupEngineActions.getGroup(id)).toEqual(before);
});

for (const invalid of ['{"schemaVersion":99}', '{"schemaVersion":1,"fields":{"rows":[]}}', '{bad json']) {
  it(`ignores malformed or unsupported retained fields: ${invalid}`, async () => {
    vi.resetModules(); sessionStorage.setItem("pic-web.questionnaire.v1", invalid);
    const { root } = await boot();
    expect(screen.getByLabelText("Symptom name")).toHaveProperty("value", "");
    expect(root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
  });
}

it("ignores oversized and over-row-limit envelopes without clearing unrelated storage", async () => {
  const { readQuestionnaireWebRecovery } = await import("./questionnaire-web-recovery");
  sessionStorage.setItem("unrelated", "keep");
  const row = { name: "Topic", polarity: "negative", intensity: null };
  const envelope = { schemaVersion: 2, phase: "listing", confirmedMembership: null, generation: 0,
    owner: null, groupId: null, fields: { title: "", rows: Array.from({ length: 201 }, (_, i) => ({ ...row, id: `${i}` })),
      revising: false, attempted: false }, location: "create-group", returnLocation: "create-group", focus: null,
    advisory: false, advisoryDismissed: false, returnAdvisory: false };
  for (const raw of [JSON.stringify(envelope), "x".repeat(262_145)]) {
    sessionStorage.setItem("pic-web.questionnaire.v1", raw);
    expect(readQuestionnaireWebRecovery()).toBeNull();
    expect(sessionStorage.getItem("pic-web.questionnaire.v1")).toBe(raw);
    expect(sessionStorage.getItem("unrelated")).toBe("keep");
  }
});

it("keeps in-memory Guest work usable when retained storage cannot be read", async () => {
  vi.resetModules();
  const get = Storage.prototype.getItem;
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (this: Storage, key) {
    if (this === sessionStorage && key === "pic-web.questionnaire.v1") throw new Error("Read blocked");
    return get.call(this, key);
  });
  const { root } = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "In memory" } });
  expect(root.questionnaire.store.getSnapshot().rows[0]?.name).toBe("In memory");
  expect(root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
});

it("reveals account recovery only to verified A and removes its text immediately when authority suspends", async () => {
  vi.resetModules();
  vi.stubEnv("VITE_SUPABASE_URL", "https://identity.invalid");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-fixture");
  const path = await import("./promote-path");
  const client = createClient("https://identity.invalid", "public-fixture", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const user = { id: "owner-a", email: "a@example.com", email_confirmed_at: "2026-10-26",
    app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "2026-10-26" };
  const verify = vi.spyOn(client.auth, "getUser").mockResolvedValue({ data: { user }, error: null });
  vi.spyOn(client.auth, "onAuthStateChange").mockReturnValue({
    data: { subscription: { id: "fixture", callback: () => undefined, unsubscribe: () => undefined } },
  });
  vi.spyOn(path, "createSupabaseBrowserClient").mockReturnValue(client);
  sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
    schemaVersion: 1, generation: 0, owner: "owner-a", groupId: null,
    fields: { title: "Private A title", rows: [{ id: "row-a", name: "Private A topic", polarity: "negative", intensity: 7 }],
      revising: false, attempted: false },
    location: "create-group", returnLocation: "create-group", focus: null, advisory: false, advisoryDismissed: false,
    returnAdvisory: false,
  }));
  const { root } = await boot();
  expect(screen.queryByText("Private A topic")).toBeNull();
  await act(async () => { await root.authLifecycle.verify(); });
  await screen.findByText("Private A topic");
  expect(screen.queryByTestId("finish-symptom-addition")).toBeNull();
  act(() => root.authLifecycle.suspend("checking"));
  expect(screen.queryByText("Private A topic")).toBeNull();
  expect(screen.queryByText("Private A title")).toBeNull();
  verify.mockResolvedValueOnce({ data: { user: { ...user, id: "owner-b" } }, error: null });
  await act(async () => { await expect(root.authLifecycle.verify()).rejects.toThrow("same identity"); });
  expect(screen.queryByText("Private A topic")).toBeNull();
  await act(async () => { await root.authLifecycle.verify(); });
  await screen.findByText("Private A topic");
  expect(root.questionnaire.store.getSnapshot().readOnly).toBe(true);
});

it("shows an uncertain Guest submission read-only after reload and never reconstructs its create request", async () => {
  vi.resetModules();
  const first = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Uncertain saved topic" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "7" }));
  const provider = first.root.repositoryPort.getProvider();
  const save = provider.saveGroup.bind(provider);
  vi.spyOn(provider, "saveGroup").mockImplementationOnce(async (group) => {
    await save(group); throw new Error("Response lost");
  });
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  await screen.findByText("Open utilities to try again.");
  first.view.unmount(); vi.restoreAllMocks(); vi.resetModules();
  const second = await boot();
  await screen.findByTestId("questionnaire-readonly-recovery");
  expect(screen.getByText("Uncertain saved topic")).toBeDefined();
  expect(screen.queryByTestId("finish-symptom-addition")).toBeNull();
  expect(second.root.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
  await act(async () => {
    expect(await second.root.questionnaire.actionsFor(0).finish()).toBe(false);
  });
});

it("retains input and refuses a write when an older editable envelope cannot be replaced or invalidated", async () => {
  vi.resetModules();
  const { root } = await boot();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Keep before storage failure" } });
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByRole("button", { name: "5" }));
  const set = Storage.prototype.setItem;
  const remove = Storage.prototype.removeItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key, value) {
    if (this === sessionStorage) throw new Error("Storage blocked");
    return set.call(this, key, value);
  });
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(function (this: Storage, key) {
    if (this === sessionStorage) throw new Error("Invalidation blocked");
    return remove.call(this, key);
  });
  const write = vi.spyOn(root.repositoryPort.getProvider(), "saveGroup");
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  await screen.findByText("Open utilities to try again.");
  expect(write).not.toHaveBeenCalled();
  expect(screen.getByText("Keep before storage failure")).toBeTruthy();
  vi.restoreAllMocks();
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  await screen.findByRole("button", { name: "Yes" });
});
