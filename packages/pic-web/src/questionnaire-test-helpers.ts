import { fireEvent, screen, waitFor, within } from "@testing-library/react";

/** Traverse rendered phases without submitting; safe for adding to an unfinished draft. */
export async function showQuestionnairePhase(target: "listing" | "priority" | "rating") {
  const phases = ["listing", "priority", "rating"];
  for (let step = 0; step < 3; step += 1) {
    const form = screen.getByTestId("symptom-add-step");
    const phase = form.getAttribute("data-phase")!;
    if (phase === target) break;
    fireEvent.click(screen.getByTestId(phases.indexOf(phase) < phases.indexOf(target) ?
      "finish-symptom-addition" : "questionnaire-back"));
    await waitFor(() => {
      const current = screen.getByTestId("symptom-add-step");
      if (current.getAttribute("data-phase") === phase || current.closest('[aria-hidden="true"]'))
        throw new Error("Waiting for questionnaire phase");
    }, { timeout: 5_000 });
  }
  await waitFor(() => {
    const current = screen.getByTestId("symptom-add-step");
    if (current.getAttribute("data-phase") !== target || current.closest('[aria-hidden="true"]'))
      throw new Error("Waiting for phase transition");
  }, { timeout: 5_000 });
}

export async function addQuestionnaireTopic() {
  await showQuestionnairePhase("listing");
  fireEvent.click(screen.getByTestId("add-symptom-action"));
}

export async function fillQuestionnaireTopic(index: number, name: string, intensity: string, positive = false) {
  await showQuestionnairePhase("listing");
  fireEvent.change(within(screen.getAllByTestId("questionnaire-row")[index]!).getByRole("textbox"),
    { target: { value: name } });
  if (!name.trim()) return;
  await showQuestionnairePhase("rating");
  const row = within(screen.getAllByTestId("questionnaire-row")[index]!);
  if (positive) fireEvent.change(row.getByRole("combobox"), { target: { value: "positive" } });
  if (intensity) fireEvent.click(row.getByRole("button", { name: intensity }));
}

export async function submitQuestionnaire() {
  if (screen.queryByText("Open utilities to try again.") ||
    !screen.queryAllByTestId("questionnaire-row").length && !screen.queryAllByTestId("questionnaire-existing-row").length) {
    fireEvent.click(screen.getByTestId("finish-symptom-addition")); return;
  }
  await showQuestionnairePhase("rating");
  fireEvent.click(screen.getByTestId("finish-symptom-addition"));
}
