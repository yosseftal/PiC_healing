// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AppProviders } from "./app-providers";
import { GuestFlowRouter } from "./guest-flow-router";
import { compositionRoot } from "./composition-root";
import { resetGuestFlowFactsForTest } from "./guest-flow-facts";
import { advanceInquiryGeneration, inquiryGenerationStore, trackFlowOperation } from "./inquiry-lifecycle";
import { fillQuestionnaireTopic, showQuestionnairePhase, submitQuestionnaire } from "./questionnaire-test-helpers";

afterEach(() => {
  cleanup(); vi.restoreAllMocks(); resetGuestFlowFactsForTest(); localStorage.clear(); sessionStorage.clear();
});

it("lists names, confirms priority, then rates without accepting captured out-of-phase edits", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const save = vi.spyOn(compositionRoot.repositoryPort.getProvider(), "saveGroup");
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  await screen.findByLabelText("Symptom name");
  const listing = compositionRoot.questionnaire.actionsFor(inquiryGenerationStore.getSnapshot());
  const id = compositionRoot.questionnaire.store.getSnapshot().rows[0]!.id;
  await act(async () => {
    listing.edit(id, { intensity: 8 }); listing.edit(id, { polarity: "positive" });
    listing.move(id, 1); await listing.finish();
  });
  expect(compositionRoot.questionnaire.store.getSnapshot().rows[0]).toMatchObject({ intensity: null, polarity: "negative" });
  expect(screen.queryByLabelText("Polarity")).toBeNull();
  expect(screen.queryByRole("button", { name: /^Move topic up/ })).toBeNull();
  fireEvent.change(screen.getByLabelText("Symptom name"), { target: { value: "Neck" } });
  fireEvent.click(screen.getByRole("button", { name: "Review priorities" }));
  await screen.findByRole("button", { name: "Confirm order" });
  const priority = compositionRoot.questionnaire.actionsFor(inquiryGenerationStore.getSnapshot());
  await act(async () => {
    priority.add(); priority.setTitle("Out of phase");
    priority.edit(id, { name: "Out of phase" }); priority.edit(id, { intensity: 9 });
    await priority.finish();
  });
  expect(screen.queryByLabelText("Symptom name")).toBeNull();
  expect(screen.queryByTestId("add-symptom-action")).toBeNull();
  expect(screen.queryByLabelText("Polarity")).toBeNull();
  await act(async () => { listing.edit(id, { name: "Stale" }); listing.add(); await listing.finish(); });
  expect(compositionRoot.questionnaire.store.getSnapshot().rows.map((row) => row.name)).toEqual(["Neck"]);
  expect(screen.getByRole("button", { name: "Confirm order" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Confirm order" }));
  await screen.findByRole("button", { name: "Submit questionnaire" });
  expect(screen.getByLabelText("Polarity")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "10" })).toBeTruthy();
  const rating = compositionRoot.questionnaire.actionsFor(inquiryGenerationStore.getSnapshot());
  await act(async () => {
    rating.add(); rating.setTitle("Out of phase"); rating.edit(id, { name: "Out of phase" });
    priority.edit(id, { intensity: 10 }); await priority.backPhase();
  });
  expect(compositionRoot.questionnaire.store.getSnapshot().title).toBe("");
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toHaveLength(1);
  expect(compositionRoot.questionnaire.store.getSnapshot().rows[0]).toMatchObject({ name: "Neck", intensity: null });
  expect(screen.queryByRole("combobox", { name: "Interference / suffering intensity" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Submit questionnaire" }));
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "1" }));
  fireEvent.change(screen.getByLabelText("Polarity"), { target: { value: "positive" } });
  expect(compositionRoot.questionnaire.store.getSnapshot().rows[0])
    .toMatchObject({ id, name: "Neck", intensity: 1, polarity: "positive" });
  fireEvent.click(screen.getByRole("button", { name: "Submit questionnaire" }));
  await screen.findByTestId("muscle-test-no");
  expect(save).toHaveBeenCalledTimes(1);
});

it.each(["settled", "failed", "provider", "generation"] as const)(
  "settles an admitted operation before a phase change and rejects invalidated access: %s", async (outcome) => {
    localStorage.setItem("pic-web.locale.v1", "en");
    const provider = compositionRoot.repositoryPort.getProvider();
    const save = vi.spyOn(provider, "saveGroup");
    render(<AppProviders><GuestFlowRouter /></AppProviders>);
    fireEvent.click(await screen.findByTestId("welcome-start"));
    fireEvent.change(await screen.findByLabelText("Symptom name"), { target: { value: "Retained topic" } });
    const actions = compositionRoot.questionnaire.actionsFor(inquiryGenerationStore.getSnapshot());
    const before = structuredClone(compositionRoot.questionnaire.store.getSnapshot().rows);
    let resolve!: () => void;
    let reject!: (error: Error) => void;
    const pending = trackFlowOperation(() => new Promise<void>((done, fail) => { resolve = done; reject = fail; }));
    const settled = pending.catch(() => undefined);
    let transition!: ReturnType<typeof actions.nextPhase>;
    act(() => { transition = actions.nextPhase(); });
    await screen.findByText("Waiting for the current action. Your work stays here.");
    await act(async () => {
      actions.add(); actions.edit(before[0]!.id, { name: "Too late" });
      await actions.nextPhase(); await actions.backPhase();
    });
    expect(compositionRoot.questionnaire.store.getSnapshot().phase).toBe("listing");
    expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
    try {
      await act(async () => {
        if (outcome === "provider") compositionRoot.repositoryPort.swapProvider(new Proxy(provider, {}));
        if (outcome === "generation") advanceInquiryGeneration();
        if (outcome === "failed") reject(new Error("Admitted write failed")); else resolve();
        await settled;
        expect(await transition).toBe(outcome === "settled");
      });
      await waitFor(() => expect(compositionRoot.questionnaireNavigation.store.getSnapshot().waiting).toBe(false));
      expect(compositionRoot.questionnaire.store.getSnapshot().phase).toBe(outcome === "settled" ? "priority" : "listing");
      if (outcome !== "generation") expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
      expect(save).not.toHaveBeenCalled();
      expect(compositionRoot.groupEngineStore.getSnapshot().activeGroupId).toBeNull();
    } finally { resolve(); await settled; compositionRoot.repositoryPort.swapProvider(provider); }
  },
);

it("returns from a saved Guest joint question to Rating without exposing or rewriting historical ratings", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const id = await compositionRoot.groupEngineActions.createDraftGroup("Saved list");
  const topic = await compositionRoot.groupEngineActions.addSymptom(id, "Historical zero");
  await compositionRoot.groupEngineActions.rate(topic, { intensity: 0, polarity: "positive" });
  const before = await compositionRoot.groupEngineActions.getGroup(id);
  const save = vi.spyOn(compositionRoot.repositoryPort.getProvider(), "saveGroup");
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  await screen.findByText("Historical zero");
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  await screen.findByTestId("muscle-test-yes");
  fireEvent.click(screen.getByTestId("questionnaire-back"));
  await screen.findByTestId("questionnaire-existing-row");
  expect(screen.getByTestId("symptom-add-step").getAttribute("data-phase")).toBe("rating");
  expect(screen.queryByLabelText("Polarity")).toBeNull();
  expect(screen.queryByText("0/10")).toBeNull();
  expect(await compositionRoot.groupEngineActions.getGroup(id)).toEqual(before);
  expect(save).not.toHaveBeenCalled();
});

it("retains responses through Back and rejects a Listing handler even after returning to Listing", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  await screen.findByLabelText("Symptom name");
  const listing = compositionRoot.questionnaire.actionsFor(inquiryGenerationStore.getSnapshot());
  await fillQuestionnaireTopic(0, "Neck צוואר", "10", true);
  const before = structuredClone(compositionRoot.questionnaire.store.getSnapshot().rows);
  const save = vi.spyOn(compositionRoot.repositoryPort.getProvider(), "saveGroup");
  await showQuestionnairePhase("listing");
  await act(async () => {
    listing.add(); listing.remove(before[0]!.id); listing.undo();
    listing.setTitle("Old"); listing.edit(before[0]!.id, { name: "Old" });
  });
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
  expect(screen.getByLabelText("List name (optional)")).toHaveProperty("value", "");
  fireEvent.click(screen.getByTestId("questionnaire-back"));
  await screen.findByTestId("questionnaire-preparation");
  fireEvent.click(screen.getByRole("button", { name: "Return to questionnaire" }));
  await screen.findByLabelText("Symptom name");
  await showQuestionnairePhase("rating");
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
  expect(save).not.toHaveBeenCalled();
  await submitQuestionnaire();
  await screen.findByTestId("muscle-test-yes");
  const id = compositionRoot.groupEngineStore.getSnapshot().activeGroupId!;
  const group = await compositionRoot.groupEngineActions.getGroup(id);
  fireEvent.click(screen.getByTestId("questionnaire-back"));
  await screen.findByTestId("questionnaire-existing-row");
  expect(screen.getByTestId("symptom-add-step").getAttribute("data-phase")).toBe("rating");
  expect(screen.queryByLabelText("Polarity")).toBeNull();
  await showQuestionnairePhase("listing");
  expect(await compositionRoot.groupEngineActions.getGroup(id)).toEqual(group);
  expect(save).toHaveBeenCalledTimes(1);
});

it("removes an accidental blank topic and restores it with its original identity", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const view = render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  fireEvent.change(await screen.findByLabelText("Symptom name"), { target: { value: "Neck" } });
  fireEvent.click(screen.getByTestId("add-symptom-action"));
  const before = structuredClone(compositionRoot.questionnaire.store.getSnapshot().rows);
  fireEvent.click(screen.getAllByRole("button", { name: /^Remove topic/ })[1]!);
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual([before[0]]);
  view.unmount();
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByRole("button", { name: /^Undo removal/ }));
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
  fireEvent.click(screen.getAllByRole("button", { name: /^Remove topic/ })[1]!);
  fireEvent.click(screen.getByRole("button", { name: "Review priorities" }));
  await screen.findByRole("button", { name: "Confirm order" });
});

it("keeps an empty list recoverable and focuses Add after removing its last topic", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  fireEvent.change(await screen.findByLabelText("List name (optional)"), { target: { value: "Retained title" } });
  fireEvent.click(screen.getByRole("button", { name: /^Remove topic/ }));
  expect(screen.getByTestId("add-symptom-action")).toBe(document.activeElement);
  expect(screen.getByText("Add at least one topic to continue.")).toBeTruthy();
  expect(compositionRoot.questionnaire.store.getSnapshot().storageUnavailable).toBe(false);
  expect(JSON.parse(sessionStorage.getItem("pic-web.questionnaire.v1")!).fields.rows).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: /^Undo removal/ }));
  expect(document.activeElement).toBe(screen.getByLabelText("Symptom name"));
});

it("restores the selected duplicate by ID, values and position after returning from Rating", async () => {
  localStorage.setItem("pic-web.locale.v1", "en");
  const save = vi.spyOn(compositionRoot.repositoryPort.getProvider(), "saveGroup");
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  await screen.findByLabelText("Symptom name");
  await fillQuestionnaireTopic(0, "Neck", "3");
  await showQuestionnairePhase("listing");
  fireEvent.click(screen.getByTestId("add-symptom-action"));
  await fillQuestionnaireTopic(1, "Neck", "8", true);
  const before = structuredClone(compositionRoot.questionnaire.store.getSnapshot().rows);
  await showQuestionnairePhase("listing");
  fireEvent.click(screen.getAllByRole("button", { name: /^Remove topic/ })[0]!);
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual([before[1]]);
  fireEvent.click(screen.getByRole("button", { name: /^Undo removal/ }));
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
  expect(document.activeElement).toBe(screen.getAllByLabelText("Symptom name")[0]);
  await showQuestionnairePhase("rating");
  expect(compositionRoot.questionnaire.store.getSnapshot().rows).toEqual(before);
  expect(save).not.toHaveBeenCalled();
});

it.each(["en", "he"])("%s names duplicate and blank row actions by topic and current position", async (locale) => {
  localStorage.setItem("pic-web.locale.v1", locale);
  render(<AppProviders><GuestFlowRouter /></AppProviders>);
  fireEvent.click(await screen.findByTestId("welcome-start"));
  const name = locale === "en" ? "Symptom name" : "שם הסימפטום";
  fireEvent.change(await screen.findByLabelText(name), { target: { value: "Neck צוואר" } });
  fireEvent.click(screen.getByTestId("add-symptom-action"));
  expect(screen.getByRole("button", { name: locale === "en" ? "Remove topic: \u2068Unnamed topic\u2069 (priority \u20682\u2069)" :
    "הסרת נושא: \u2068נושא ללא שם\u2069 (סדר עדיפות \u20682\u2069)" })).toBeTruthy();
  fireEvent.change(screen.getAllByLabelText(name)[1]!, { target: { value: "Neck צוואר" } });
  const removeName = locale === "en" ? "Remove topic: \u2068Neck צוואר\u2069 (priority \u20682\u2069)" :
    "הסרת נושא: \u2068Neck צוואר\u2069 (סדר עדיפות \u20682\u2069)";
  fireEvent.click(screen.getByRole("button", { name: removeName }));
  fireEvent.click(screen.getByRole("button", { name: locale === "en" ?
    "Undo removal: \u2068Neck צוואר\u2069 (priority \u20682\u2069)" :
    "ביטול ההסרה: \u2068Neck צוואר\u2069 (סדר עדיפות \u20682\u2069)" }));
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
  await screen.findByRole("button", { name: locale === "en" ?
    "Move topic up: \u2068Neck צוואר\u2069 (priority \u20682\u2069)" :
    "העלאת הנושא בסדר העדיפות: \u2068Neck צוואר\u2069 (סדר עדיפות \u20682\u2069)" });
  const beforeIds = screen.getAllByTestId("questionnaire-row").map((row) => row.getAttribute("data-topic-id"));
  fireEvent.click(screen.getByRole("button", { name: locale === "en" ?
    "Move topic up: \u2068Neck צוואר\u2069 (priority \u20682\u2069)" :
    "העלאת הנושא בסדר העדיפות: \u2068Neck צוואר\u2069 (סדר עדיפות \u20682\u2069)" }));
  expect(screen.getAllByTestId("questionnaire-row").map((row) => row.getAttribute("data-topic-id")))
    .toEqual([beforeIds[1], beforeIds[0]]);
  expect(document.activeElement?.getAttribute("aria-label")).toBe(locale === "en" ?
    "Move topic down: \u2068Neck צוואר\u2069 (priority \u20681\u2069)" :
    "הורדת הנושא בסדר העדיפות: \u2068Neck צוואר\u2069 (סדר עדיפות \u20681\u2069)");
});
