import { createRoot } from "react-dom/client";
import { AppProviders } from "../src/app-providers";
import { compositionRoot } from "../src/composition-root";
import { SymptomGroupSummaryScreen } from "../src/SymptomGroupSummaryScreen";
import "../src/visual-foundation/visual-foundation.css";

const params = new URLSearchParams(location.search);
const locale = params.get("locale") === "en" ? "en" : "he";
localStorage.setItem("pic-web.locale.v1", locale);
const actions = compositionRoot.groupEngineActions;
const id = await actions.createDraftGroup("");
const zero = await actions.addSymptom(id, "נשימה רגועה ושקטה לאורך היום Quiet and easy breathing throughout the day");
await actions.rate(zero, { polarity: "positive", intensity: 0 });
const negative = await actions.addSymptom(id, "הצוואר והגב העליון Upper back and neck");
await actions.rate(negative, { polarity: "negative", intensity: 8 });
const positive = await actions.addSymptom(id, "שינה ומנוחה Rest and sleep");
await actions.rate(positive, { polarity: "positive", intensity: 4 });
await actions.addSymptom(id, "נושא חדש New topic");
await actions.setJointTreatmentMuscleTest(id, "together");
await actions.finalizeGroup(id);
const root = document.getElementById("root")!;
const originalRead = actions.getGroup;
const originalRate = actions.rate;
const provider = compositionRoot.repositoryPort.getProvider();
const originalSave = provider.saveGroup.bind(provider);
let reads = 0;
let ratings = 0;
let writes = 0;
let failRead = false;
let sourceReady = params.get("recovery") !== "initial";
let releaseInitialFailure!: () => void;
const initialFailure = new Promise<void>((resolve) => { releaseInitialFailure = resolve; });
// Deterministic provider failures include startup identity reads; the test controls source availability only.
window.addEventListener("fixture-summary-read-unavailable", () => releaseInitialFailure());
window.addEventListener("fixture-summary-source-ready", () => { sourceReady = true; });
root.dataset.ratings = "0";
root.dataset.writes = "0";
actions.getGroup = async (groupId) => {
  root.dataset.reads = String(++reads);
  if (!sourceReady) {
    await initialFailure;
    throw new Error("Fixture initial summary read unavailable");
  }
  if (failRead) {
    failRead = false;
    await new Promise((resolve) => setTimeout(resolve, 250));
    throw new Error("Fixture summary read unavailable");
  }
  return originalRead(groupId);
};
actions.rate = async (topicId, input) => {
  root.dataset.ratings = String(++ratings);
  await originalRate(topicId, input);
  if (params.get("recovery") === "refresh") failRead = true;
};
provider.saveGroup = async (group) => {
  root.dataset.writes = String(++writes);
  await originalSave(group);
};
createRoot(document.getElementById("root")!).render(
  <AppProviders><SymptomGroupSummaryScreen groupId={id} /></AppProviders>,
);
