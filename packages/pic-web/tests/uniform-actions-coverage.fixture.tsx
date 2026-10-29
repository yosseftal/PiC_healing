import { AppProviders } from "../src/app-providers";
import { CompletionReturnScreen } from "../src/CompletionReturnScreen";
import { CompletionRecoveryScreen } from "../src/CompletionRecoveryScreen";
import { createCompletionPresentation } from "../src/completion-presentation";
import { createRoot } from "react-dom/client";
import { FrameAction, FrameNavigation, OverlayClose, OverlayHeader } from "../src/action-layout/FrameActions";
import { LocaleProvider } from "../src/i18n/locale-provider";
import { saveLocale } from "../src/i18n/locale";
import {
  TherapeuticContentCard, TherapeuticFrame, TherapeuticTableScroller,
} from "../src/therapeutic-frame/TherapeuticFrame";
import "../src/visual-foundation/visual-foundation.css";

const params = new URLSearchParams(window.location.search);
const hebrew = params.get("locale") === "he";
saveLocale(hebrew ? "he" : "en");
if (params.get("scale") === "200") document.documentElement.style.fontSize = "200%";
const count = Number(params.get("actions") ?? 2);
const long = params.get("labels") === "long";
const state = params.get("state");
const title = hebrew ? "זמן להתבוננות" : "Time to notice";
const primary = long
  ? (hebrew ? "להמשיך לשלב הבא בדרך שלך" : "Continue to the next step")
  : (hebrew ? "להמשיך" : "Continue");
const secondary = long
  ? (hebrew ? "לחזור ולבחור בזמן המתאים" : "Return and choose in your time")
  : (hebrew ? "לחזור" : "Return");
const pending = state === "pending";
const overlay = params.get("overlay");
const root = document.getElementById("root");
if (root === null) throw new Error("Shared action fixture requires #root");

const screen = params.get("screen");
if (screen === "completion" || screen === "recovery") {
  const presentation = createCompletionPresentation({
    captureAccess: () => () => {},
    currentScope: () => ({ owner: null, generation: 0, providerKey: "guest" }),
    getCurrentGroupId: () => "fixture-group",
    getSession: async () => ({
      id: "fixture-completed", treatment_id: "fixture-treatment", linked_group_id: "fixture-group", units: [],
      terminal_nemar_response: "yes", success_declared: true, finished_at: "2026-10-29T12:00:00Z", integrating_reason: null,
    }),
    onReturnToQuestionnaire: () => true,
    onChooseCatalog: () => true,
  });
  await presentation.showConfirmed("fixture-completed");
  createRoot(root).render(<AppProviders>{screen === "completion" ? <CompletionReturnScreen presentation={presentation} /> :
    <CompletionRecoveryScreen />}</AppProviders>);
} else {
createRoot(root).render(
  <LocaleProvider>
    {overlay ? (
      <OverlayHeader close={<OverlayClose aria-label={hebrew ? "סגירה" : "Close"} data-testid="close" />}>
        <h2>{overlay === "utilities" ? title : (hebrew ? "מקום בטוח לתהליך שלך" : "A safe place for your work")}</h2>
      </OverlayHeader>
    ) : (
      <TherapeuticFrame title={title} stageLabel="Fixture content"
        width={params.get("width") === "wide" ? "wide" : "reading"}
        navigation={params.get("back") === "absent" ? undefined : (
          <FrameNavigation data-testid="back">{hebrew ? "חזרה" : "Back"}</FrameNavigation>
        )}
        primaryAction={count >= 1 ? (
          <FrameAction data-testid="primary" disabled={state === "disabled" || pending} aria-busy={pending}>
            <span>{primary}</span>
          </FrameAction>
        ) : undefined}
        secondaryAction={count >= 2 ? (
          <FrameAction intent="secondary" data-testid="secondary"><span>{secondary}</span></FrameAction>
        ) : undefined}
      >
        <TherapeuticContentCard aria-label="Long guidance">
          <TherapeuticTableScroller aria-label="Wide details">
            <table><tbody><tr>
              {Array.from({ length: 18 }, (_, index) => <td key={index}>Detail&nbsp;{index + 1}</td>)}
            </tr></tbody></table>
          </TherapeuticTableScroller>
          {Array.from({ length: 80 }, (_, index) => <p key={index}>
            {hebrew ? "אפשר לעצור, להקשיב ולהמשיך בקצב שלך." : "Pause, notice, and continue at your own pace."}
          </p>)}
        </TherapeuticContentCard>
      </TherapeuticFrame>
    )}
  </LocaleProvider>,
);

}
