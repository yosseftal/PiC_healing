// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createSummaryPriority } from "./summary-priority";
import { AppProviders } from "./app-providers";
import { compositionRoot } from "./composition-root";
import { resetGuestFlowFactsForTest } from "./guest-flow-facts";
import { SymptomGroupSummaryScreen } from "./SymptomGroupSummaryScreen";
import { advanceInquiryGeneration, inquiryGenerationStore } from "./inquiry-lifecycle";

afterEach(() => { cleanup(); vi.restoreAllMocks(); resetGuestFlowFactsForTest(); localStorage.clear(); });

async function prepare(title = "", locale = "en") {
  localStorage.setItem("pic-web.locale.v1", locale);
  const actions = compositionRoot.groupEngineActions;
  const id = await actions.createDraftGroup(title);
  const symptomId = await actions.addSymptom(id, "Quiet breath נשימה רגועה");
  await actions.rate(symptomId, { polarity: "positive", intensity: 0 });
  await actions.setJointTreatmentMuscleTest(id, "together");
  await actions.finalizeGroup(id);
  const view = render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  const row = await screen.findByTestId(`summary-symptom-${symptomId}`);
  return { id, symptomId, row, actions, view };
}

it.each(["", "   "])("shows an untitled list without an empty title or total, retaining historical zero (%j)", async (title) => {
  const { row } = await prepare(title);
  expect(screen.queryByTestId("summary-group-name")).toBeNull();
  expect(screen.queryByTestId("symptom-count")).toBeNull();
  expect(row.textContent).toContain("Priority 1");
  expect(row.textContent).toContain("Intensity 0/10");
  expect(row.textContent).toContain("Positive");
});

it("groups by polarity without writes, preserves original priority, and restores manual reorder controls", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const actions = compositionRoot.groupEngineActions;
  const id = await actions.createDraftGroup("My list");
  const first = await actions.addSymptom(id, "Quiet breath נשימה רגועה");
  await actions.rate(first, { polarity: "positive", intensity: 0 });
  const second = await actions.addSymptom(id, "Back");
  await actions.rate(second, { polarity: "negative", intensity: 8 });
  const third = await actions.addSymptom(id, "Rest");
  await actions.rate(third, { polarity: "positive", intensity: 4 });
  await actions.addSymptom(id, "New topic");
  await actions.setJointTreatmentMuscleTest(id, "together");
  await actions.finalizeGroup(id);
  render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  await screen.findByTestId(`summary-symptom-${third}`);
  const before = await actions.getGroup(id);
  const provider = compositionRoot.repositoryPort.getProvider();
  const save = vi.spyOn(provider, "saveGroup");
  const reorder = vi.spyOn(provider, "reorderSymptoms");
  const rate = vi.spyOn(actions, "rate");
  const reveal = vi.spyOn(actions, "revealPriorRating");
  fireEvent.click(screen.getByRole("button", { name: "Open utilities" }));
  const selector = screen.getByRole("combobox", { name: "Summary view" });
  expect((selector as HTMLSelectElement).value).toBe("manual");
  fireEvent.change(selector, { target: { value: "polarity" } });
  fireEvent.click(screen.getByRole("button", { name: "Close utilities" }));
  const negative = screen.getByRole("region", { name: "Negative" });
  const positive = screen.getByRole("region", { name: "Positive" });
  const unrated = screen.getByRole("region", { name: "Unrated" });
  expect(negative.textContent).toContain("Priority 2Back");
  expect(positive.textContent).toContain("Priority 1Quiet breath נשימה רגועה");
  expect(positive.textContent).toContain("Priority 3Rest");
  expect(unrated.textContent).toContain("Priority 4New topicUnrated");
  expect(screen.queryByRole("button", { name: /^Move topic up/ })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Open utilities" }));
  fireEvent.change(screen.getByRole("combobox", { name: "Summary view" }), { target: { value: "manual" } });
  fireEvent.click(screen.getByRole("button", { name: "Close utilities" }));
  expect(within(screen.getByTestId(`summary-symptom-${second}`)).getByRole("button", { name: /^Move topic up/ }))
    .toBeTruthy();
  expect(save).not.toHaveBeenCalled();
  expect(reorder).not.toHaveBeenCalled();
  expect(rate).not.toHaveBeenCalled();
  expect(reveal).not.toHaveBeenCalled();
  expect(await actions.getGroup(id)).toEqual(before);
});

it("unmounts summary history for one blind response, retains input on remount, and explicitly reveals a real zero", async () => {
  const { id, symptomId, actions, view } = await prepare();
  const before = await actions.getGroup(id);
  const reveal = vi.spyOn(actions, "revealPriorRating");
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  expect(screen.queryByTestId("summary-muscle-test")).toBeNull();
  expect(screen.queryByTestId("revealed-prior-rating")).toBeNull();
  expect(screen.queryByTestId("confirm-group-summary")).toBeNull();
  expect(screen.queryByRole("region", { name: "Positive" })).toBeNull();
  expect(document.body.textContent).not.toContain("Intensity 0/10");
  expect(reveal).not.toHaveBeenCalled();
  expect((screen.getByRole("button", { name: "Save current rating" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByRole("combobox", { name: "Polarity" }), { target: { value: "positive" } });
  fireEvent.change(screen.getByRole("combobox", { name: "Intensity" }), { target: { value: "6" } });
  view.unmount();
  render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  expect((screen.getByRole("combobox", { name: "Intensity" }) as HTMLSelectElement).value).toBe("6");
  expect((screen.getByRole("combobox", { name: "Polarity" }) as HTMLSelectElement).value).toBe("positive");
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  fireEvent.click(await screen.findByTestId("reveal-prior-rating"));
  await waitFor(() => expect(screen.getByTestId("revealed-prior-rating").textContent).toBe("Prior: Positive, 0/10"));
  fireEvent.change(screen.getByRole("combobox", { name: "Intensity" }), { target: { value: "0" } });
  fireEvent.click(screen.getByRole("button", { name: "Save current rating" }));
  const row = await screen.findByTestId(`summary-symptom-${symptomId}`);
  expect(row.textContent).toContain("Intensity 0/10");
  expect(before?.symptoms[0]).toMatchObject({ polarity: "positive", intensity: 0 });
  expect((await actions.getGroup(id))?.symptoms[0]).toMatchObject({ id: symptomId, polarity: "positive", intensity: 0 });
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  expect(screen.queryByTestId("revealed-prior-rating")).toBeNull();
  expect((screen.getByRole("combobox", { name: "Intensity" }) as HTMLSelectElement).value).toBe("");
});

it("retains a confirmed current rating when summary refresh fails and retries without rating again", async () => {
  const { symptomId, actions } = await prepare();
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  fireEvent.change(screen.getByRole("combobox", { name: "Intensity" }), { target: { value: "3" } });
  const rate = vi.spyOn(actions, "rate");
  vi.spyOn(actions, "getGroup").mockRejectedValueOnce(new Error("Refresh unavailable"));
  fireEvent.click(screen.getByRole("button", { name: "Save current rating" }));
  await screen.findByText("Your rating is saved. Refresh the summary to continue.");
  expect(screen.getByRole("combobox", { name: "Intensity" }).matches(":disabled")).toBe(true);
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  const returnAction = screen.getByRole("button", { name: "Return to summary" });
  expect(returnAction.matches(":disabled")).toBe(true);
  fireEvent.click(returnAction);
  act(() => compositionRoot.summaryRating.actionsFor(inquiryGenerationStore.getSnapshot()).cancel());
  expect(compositionRoot.summaryRating.store.getSnapshot()).toMatchObject({ symptomId, saved: true, recovery: true });
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  expect(screen.queryByTestId("confirm-group-summary")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Refresh summary" }));
  await screen.findByTestId(`summary-symptom-${symptomId}`);
  expect(rate).toHaveBeenCalledExactlyOnceWith(symptomId, { polarity: "negative", intensity: 3 });
});

it("rejects retained rating callbacks after explicit inquiry reset", async () => {
  const { id, symptomId, actions } = await prepare();
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  fireEvent.change(screen.getByRole("combobox", { name: "Intensity" }), { target: { value: "5" } });
  const stale = compositionRoot.summaryRating.actionsFor(inquiryGenerationStore.getSnapshot());
  const rate = vi.spyOn(actions, "rate");
  await act(async () => { await compositionRoot.inquiryResetActions.resetInquiry(true); });
  await act(async () => {
    stale.edit({ intensity: 9 });
    await stale.save();
    await stale.start(id, symptomId);
  });
  expect(rate).not.toHaveBeenCalled();
  expect(compositionRoot.summaryRating.store.getSnapshot()).toMatchObject({ symptomId: null, inputIntensity: null });
});

it("offers a truthful return when public rating access is unavailable without hydrating private engine state", async () => {
  const { actions } = await prepare();
  vi.spyOn(actions, "hasPriorRating").mockRejectedValueOnce(new Error("Unknown symptom after reload"));
  const rate = vi.spyOn(actions, "rate");
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByText("This information is currently unavailable.");
  expect(screen.queryByTestId("rating-control")).toBeNull();
  expect((screen.getByRole("button", { name: "Save current rating" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Return to summary" }));
  expect(screen.getByTestId("confirm-group-summary")).toBeTruthy();
  expect(rate).not.toHaveBeenCalled();
});

it("masks a retained response immediately on provider change and rejects both old and newly captured callbacks", async () => {
  const { actions } = await prepare();
  fireEvent.click(screen.getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  fireEvent.change(screen.getByRole("combobox", { name: "Intensity" }), { target: { value: "5" } });
  const generation = inquiryGenerationStore.getSnapshot();
  const stale = compositionRoot.summaryRating.actionsFor(generation);
  const provider = compositionRoot.repositoryPort.getProvider();
  const rate = vi.spyOn(actions, "rate");
  try {
    compositionRoot.repositoryPort.swapProvider(new Proxy(provider, {}));
    expect(compositionRoot.summaryRating.store.getSnapshot()).toMatchObject({ name: "", symptomId: null });
    await stale.save();
    const newlyCaptured = compositionRoot.summaryRating.actionsFor(generation);
    await newlyCaptured.save();
    expect(rate).not.toHaveBeenCalled();
    act(() => compositionRoot.groupEngineStore.notify());
    expect(screen.queryByTestId("rating-control")).toBeNull();
    expect(compositionRoot.summaryRating.store.getSnapshot().inputIntensity).toBeNull();
  } finally {
    act(() => {
      compositionRoot.repositoryPort.swapProvider(provider);
      compositionRoot.groupEngineStore.notify();
    });
  }
});

it("distinguishes an unavailable initial summary and retries only its read", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const actions = compositionRoot.groupEngineActions;
  const id = await actions.createDraftGroup("Recovery");
  const topic = await actions.addSymptom(id, "Breath");
  await actions.rate(topic, { polarity: "positive", intensity: 0 });
  await actions.setJointTreatmentMuscleTest(id, "together");
  await actions.finalizeGroup(id);
  const before = await actions.getGroup(id);
  const read = vi.spyOn(actions, "getGroup").mockRejectedValueOnce(new Error("Read unavailable"));
  const provider = compositionRoot.repositoryPort.getProvider();
  const save = vi.spyOn(provider, "saveGroup");
  const reorder = vi.spyOn(provider, "reorderSymptoms");
  const rate = vi.spyOn(actions, "rate");
  const finalize = vi.spyOn(actions, "finalizeGroup");
  const answer = vi.spyOn(actions, "setJointTreatmentMuscleTest");
  render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  const retry = await screen.findByRole("button", { name: "Retry summary read" });
  expect(screen.getByText("This information is currently unavailable.")).toBeTruthy();
  expect(screen.queryByText("Loading summary…")).toBeNull();
  expect(screen.getByTestId("questionnaire-back").matches(":disabled")).toBe(false);
  fireEvent.click(retry);
  await screen.findByTestId(`summary-symptom-${topic}`);
  expect(read).toHaveBeenCalledTimes(2);
  expect(save).not.toHaveBeenCalled();
  expect(reorder).not.toHaveBeenCalled();
  expect(rate).not.toHaveBeenCalled();
  expect(finalize).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
  expect(await actions.getGroup(id)).toEqual(before);
});

it("focuses the ready blind topic and restores its exact action after cancel and save", async () => {
  const { symptomId, row } = await prepare();
  const trigger = within(row).getByRole("button", { name: /^Rate this topic again/ });
  trigger.focus();
  fireEvent.click(trigger);
  const input = await screen.findByRole("combobox", { name: "Intensity" });
  await waitFor(() => expect(document.activeElement?.textContent).toBe("Quiet breath נשימה רגועה"));
  fireEvent.click(screen.getByRole("button", { name: "Return to summary" }));
  const returned = within(screen.getByTestId(`summary-symptom-${symptomId}`))
    .getByRole("button", { name: /^Rate this topic again/ });
  expect(document.activeElement).toBe(returned);
  fireEvent.click(returned);
  await screen.findByRole("combobox", { name: "Intensity" });
  fireEvent.change(input.isConnected ? input : screen.getByRole("combobox", { name: "Intensity" }),
    { target: { value: "4" } });
  fireEvent.click(screen.getByRole("button", { name: "Save current rating" }));
  await waitFor(() => expect(document.activeElement).toBe(within(screen.getByTestId(`summary-symptom-${symptomId}`))
    .getByRole("button", { name: /^Rate this topic again/ })));
});

it("keeps loading distinct until a read settles and never lets an older group replace the latest one", async () => {
  const { id, actions, view } = await prepare();
  view.unmount();
  const group = await actions.getGroup(id);
  let finishRead!: (value: typeof group) => void;
  vi.spyOn(actions, "getGroup").mockImplementationOnce(() => new Promise((resolve) => { finishRead = resolve; }));
  render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  expect(screen.getByText("Loading group summary…")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Retry summary read" })).toBeNull();
  const current = compositionRoot.summaryPriority.actionsFor(inquiryGenerationStore.getSnapshot());
  await act(async () => { await current.load("missing-group"); });
  await screen.findByRole("button", { name: "Retry summary read" });
  await act(async () => { finishRead(group); });
  expect(screen.queryByTestId("summary-group-name")).toBeNull();
  expect(screen.queryByTestId("confirm-group-summary")).toBeNull();
});

it.each(["provider", "inquiry"])("rejects late summary reads and captured Retry after %s replacement", async (replacement) => {
  const { id, actions, view } = await prepare();
  view.unmount();
  const group = await actions.getGroup(id);
  const stale = compositionRoot.summaryPriority.actionsFor(inquiryGenerationStore.getSnapshot());
  let finishRead!: (value: typeof group) => void;
  const read = vi.spyOn(actions, "getGroup")
    .mockImplementationOnce(() => new Promise((resolve) => { finishRead = resolve; }));
  const waiting = stale.load(id);
  const provider = compositionRoot.repositoryPort.getProvider();
  try {
    if (replacement === "provider") compositionRoot.repositoryPort.swapProvider(new Proxy(provider, {}));
    else advanceInquiryGeneration();
    finishRead(group);
    await waiting;
    await stale.load(id);
    expect(read).toHaveBeenCalledTimes(1);
    expect(compositionRoot.summaryPriority.store.getSnapshot()).toMatchObject({ group: null, readStatus: "loading" });
  } finally {
    if (replacement === "provider") compositionRoot.repositoryPort.swapProvider(provider);
  }
});

it.each([false, true])("returns to the summary heading when its topic is absent (unavailable %s)", async (unavailable) => {
  const { id, row, actions } = await prepare();
  fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
  await screen.findByRole("combobox", { name: "Intensity" });
  const group = await actions.getGroup(id);
  if (group === null) throw new Error("Expected prepared group");
  vi.spyOn(actions, "getGroup").mockResolvedValueOnce(unavailable ? null : { ...group, symptoms: [] });
  await act(async () => {
    await compositionRoot.summaryPriority.actionsFor(inquiryGenerationStore.getSnapshot()).load(id);
  });
  fireEvent.click(screen.getByRole("button", { name: "Return to summary" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Group Summary" }));
});

it("does not steal focus from an open dialog while the blind topic finishes loading", async () => {
  const { row, actions } = await prepare();
  let finishPrior!: (value: boolean) => void;
  vi.spyOn(actions, "hasPriorRating").mockImplementationOnce(() => new Promise((resolve) => { finishPrior = resolve; }));
  fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
  fireEvent.click(screen.getByRole("button", { name: "Open utilities" }));
  const dialog = await screen.findByRole("dialog");
  const close = within(dialog).getByRole("button", { name: "Close utilities" });
  close.focus();
  await act(async () => { finishPrior(true); });
  expect(dialog.contains(document.activeElement)).toBe(true);
  expect(screen.queryByTestId("revealed-prior-rating")).toBeNull();
});

it("keeps the rating pending until its write settles and then returns without a second write", async () => {
  const { row, symptomId, actions } = await prepare();
  fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
  const input = await screen.findByRole("combobox", { name: "Intensity" });
  fireEvent.change(input, { target: { value: "5" } });
  let finishWrite!: () => void;
  const original = actions.rate;
  const rate = vi.spyOn(actions, "rate").mockImplementationOnce(async (id, value) => {
    await new Promise<void>((resolve) => { finishWrite = resolve; });
    await original(id, value);
  });
  const save = screen.getByRole("button", { name: "Save current rating" });
  save.focus();
  fireEvent.click(save);
  expect(save.matches(":disabled")).toBe(true);
  expect(screen.getByRole("button", { name: "Return to summary" }).matches(":disabled")).toBe(true);
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  await act(async () => { finishWrite(); });
  await waitFor(() => expect(document.activeElement).toBe(within(screen.getByTestId(`summary-symptom-${symptomId}`))
    .getByRole("button", { name: /^Rate this topic again/ })));
  expect(rate).toHaveBeenCalledExactlyOnceWith(symptomId, { polarity: "negative", intensity: 5 });
});

it("associates the current blind intensity with localized endpoints without prior values", async () => {
  const { row } = await prepare();
  fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
  const input = await screen.findByRole("combobox", { name: "Intensity" });
  const descriptionId = input.getAttribute("aria-describedby");
  expect(descriptionId).not.toBeNull();
  expect(document.getElementById(descriptionId!)?.textContent).toBe("Current intensity range: 0–10.");
  expect(screen.queryByTestId("revealed-prior-rating")).toBeNull();
});

it("does not focus an inactive summary panel when its blind topic becomes ready", async () => {
  const { row, actions, view } = await prepare();
  let finishPrior!: (value: boolean) => void;
  vi.spyOn(actions, "hasPriorRating").mockImplementationOnce(() => new Promise((resolve) => { finishPrior = resolve; }));
  const sentinel = document.createElement("button");
  sentinel.textContent = "Active screen";
  document.body.append(sentinel);
  try {
    fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
    view.container.setAttribute("inert", "");
    view.container.setAttribute("aria-hidden", "true");
    sentinel.focus();
    await act(async () => { finishPrior(true); });
    expect(document.activeElement).toBe(sentinel);
    await act(async () => { advanceInquiryGeneration(); });
    expect(document.activeElement).toBe(sentinel);
  } finally { sentinel.remove(); }
});

it("rejects a replaced owner's pending read and old Retry capability", async () => {
  const { id, actions, view } = await prepare();
  view.unmount();
  const group = await actions.getGroup(id);
  let owner = "owner-a";
  let changed!: () => void;
  let finishRead!: (value: typeof group) => void;
  const read = vi.fn(() => new Promise<typeof group>((resolve) => { finishRead = resolve; }));
  const reorder = vi.fn(async () => { throw new Error("Read recovery cannot reorder"); });
  const controller = createSummaryPriority({
    assertWriteSafe() { throw new Error("Read recovery cannot write"); },
    captureAccess() {
      const capturedOwner = owner;
      return () => { if (owner !== capturedOwner) throw new Error("Owner replaced"); };
    },
    captureScope() { const capturedOwner = owner; return () => capturedOwner === owner; },
    subscribeToScope(listener) { changed = listener; return () => {}; },
    blocked: () => false, getGroup: read, reorder,
  });
  const stale = controller.actionsFor(inquiryGenerationStore.getSnapshot());
  const waiting = stale.load(id);
  owner = "owner-b";
  changed();
  finishRead(group);
  await waiting;
  await stale.load(id);
  expect(controller.store.getSnapshot()).toMatchObject({ group: null, readStatus: "loading" });
  expect(read).toHaveBeenCalledTimes(1);
  expect(reorder).not.toHaveBeenCalled();
});

it("retains a confirmed rating when a remount supersedes its required refresh with an unavailable read", async () => {
  const { id, row, actions, symptomId, view } = await prepare();
  fireEvent.click(within(row).getByRole("button", { name: /^Rate this topic again/ }));
  fireEvent.change(await screen.findByRole("combobox", { name: "Intensity" }), { target: { value: "3" } });
  const group = await actions.getGroup(id);
  let finishRequired!: (value: typeof group) => void;
  let rejectOrdinary!: (error: Error) => void;
  const read = vi.spyOn(actions, "getGroup")
    .mockImplementationOnce(() => new Promise((resolve) => { finishRequired = resolve; }))
    .mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectOrdinary = reject; }));
  const rate = vi.spyOn(actions, "rate");
  fireEvent.click(screen.getByRole("button", { name: "Save current rating" }));
  await waitFor(() => expect(read).toHaveBeenCalledTimes(1));
  view.unmount();
  render(<AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>);
  await waitFor(() => expect(read).toHaveBeenCalledTimes(2));
  await act(async () => {
    finishRequired(group);
    rejectOrdinary(new Error("Newer summary read unavailable"));
  });
  expect(screen.getByRole("button", { name: "Refresh summary" })).toBeTruthy();
  expect(screen.getByRole("combobox", { name: "Intensity" }).matches(":disabled")).toBe(true);
  expect(screen.queryByTestId(`summary-symptom-${symptomId}`)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Refresh summary" }));
  await screen.findByTestId(`summary-symptom-${symptomId}`);
  expect(rate).toHaveBeenCalledExactlyOnceWith(symptomId, { polarity: "negative", intensity: 3 });
});
