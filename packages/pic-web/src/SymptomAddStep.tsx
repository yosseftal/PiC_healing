import { FrameAction } from "./action-layout/FrameActions";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Intensity, Polarity } from "pic-engine";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useGroupEngineState, useQuestionnaire } from "./group-engine-context";
import { useInquiryUtilities } from "./inquiry-utilities-context";
import { INPUT_CONTROL, UTILITY_CONTROL } from "./control-affordance";
import { useLocale } from "./i18n/locale-provider";
import { LocalizedMessage } from "./i18n/localized-message";
import { TherapeuticContentCard } from "./therapeutic-frame/TherapeuticFrame";
import { TherapeuticScreenFrame } from "./therapeutic-frame/TherapeuticScreenFrame";
import "./symptom-creation.css";
import { useQuestionnaireNavigation } from "./questionnaire-navigation-context";
import { topicActionName } from "./summary-messages";

export function SymptomAddStep(): ReactNode {
  const { message, locale } = useLocale();
  const { activeGroupId } = useGroupEngineState();
  const { state, actions } = useQuestionnaire();
  const navigation = useQuestionnaireNavigation();
  const { setOpen } = useInquiryUtilities();
  const names = useRef(new Map<string, HTMLInputElement>());
  const topicRows = useRef(new Map<string, HTMLFieldSetElement>());
  const form = useRef<HTMLFormElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [moveFocus, setMoveFocus] = useState<{ id: string; offset: -1 | 1 } | null>(null);
  useEffect(() => {
    if (focusId !== null) {
      const target = names.current.get(focusId) ?? topicRows.current.get(focusId);
      (target ?? addButton.current)?.focus();
      setFocusId(null);
    }
  }, [focusId, state.rows]);
  useEffect(() => {
    if (moveFocus === null) return;
    const row = topicRows.current.get(moveFocus.id);
    const requested = row?.querySelector<HTMLButtonElement>(`[data-move="${moveFocus.offset}"]`);
    const target = requested && !requested.disabled ? requested :
      row?.querySelector<HTMLButtonElement>("button[data-move]:enabled");
    target?.focus();
    setMoveFocus(null);
  }, [moveFocus, state.rows]);
  const locked = state.busy || state.recovery || navigation.state.waiting || activeGroupId !== null && !state.revising;
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFocusId(actions.add());
  }
  async function finish() {
    const accepted = state.recovery || state.phase === "rating" || state.existing !== null && !state.revising ?
      await actions.finish() : await actions.nextPhase();
    if (!accepted) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  return <TherapeuticScreenFrame allowInquiryReset questionnaireLocation="create-group"
    questionnaireBack={state.phase === "listing" ? undefined : () => { void actions.backPhase(); }}
    title={message(state.phase === "priority" ? "questionnaire.priorityPhase" : `questionnaire.${state.phase}`).text}
    primaryAction={<FrameAction type="button" data-testid="finish-symptom-addition"
          disabled={state.busy || navigation.state.waiting} onClick={() => void finish()}>
          <LocalizedMessage message={message(state.existing !== null && !state.revising ? "symptom.done" :
            state.phase === "listing" ? "questionnaire.reviewPriorities" : state.phase === "priority" ?
              "questionnaire.confirmOrder" : "questionnaire.submit")} />
        </FrameAction>}
    secondaryAction={state.phase === "listing" && (state.existing === null || state.revising) ?
        <FrameAction ref={addButton} intent="secondary" form="questionnaire-form" type="submit"
          data-testid="add-symptom-action" disabled={locked}>
          <LocalizedMessage message={message("symptom.add")} />
        </FrameAction> : null}
    stageLabel={message("group.stage").text}
    utilities={state.recovery ? <div role="status">
      <p><LocalizedMessage message={message("symptom.recovery")} /></p>
      <button className={UTILITY_CONTROL} type="button" disabled={state.busy}
        onClick={() => void actions.retry().then((saved) => {
        if (saved) setOpen(false);
      })}>
        <LocalizedMessage message={message("symptom.retry")} />
      </button>
      {state.conflict ? <button className={UTILITY_CONTROL} type="button" disabled={state.busy}
        onClick={() => void actions.reviewConflict().then((reviewed) => { if (reviewed) setOpen(false); })}>
        {message("questionnaire.reviewConflict").text}
      </button> : null}
    </div> : null}
  >
    <form id="questionnaire-form" ref={form} className="pic-symptom-step" data-testid="symptom-add-step"
      data-phase={state.phase} onSubmit={add}>
      <TherapeuticContentCard aria-label={message("group.card").text}>
        <div className="pic-symptom-form">
          {state.revising ? <p role="status"><LocalizedMessage message={message("questionnaire.pending")} /></p> : null}
          {state.existing !== null && !state.revising ? <>
            {state.existing.name ? <h2><bdi dir="auto" lang="">{state.existing.name}</bdi></h2> : null}
            <ol className="pic-questionnaire-existing">
              {state.existing.symptoms.map((row) => <li key={row.id}><bdi dir="auto" lang="">{row.name}</bdi></li>)}
            </ol>
            {state.existing.symptoms.some((row) => row.rated_at === null) || !state.existing.symptoms.length
              ? <p role="status"><LocalizedMessage message={message("questionnaire.legacyRecovery")} /></p> : null}
          </> : <>
            {state.phase === "listing" ? <label><LocalizedMessage message={message("group.name")} />
              <input className={INPUT_CONTROL} aria-label={message("group.name").text}
                placeholder={message("group.placeholder").text} dir="auto" lang="" value={state.title}
                data-navigation-focus="title"
                disabled={locked || state.revising} onChange={(event) => actions.setTitle(event.target.value)} />
            </label> : null}
            <div data-testid="questionnaire-topics" className="pic-questionnaire-topics">
              {state.rows.map((row, index) => {
                const existing = state.existing?.symptoms.some((old) => old.id === row.id) === true;
                const label = row.polarity === "negative" ? "initial.negativeIntensity" : "initial.positiveIntensity";
                return <fieldset className="pic-questionnaire-row" tabIndex={-1}
                  data-testid={existing ? "questionnaire-existing-row" : "questionnaire-row"} key={row.id}
                  ref={(node) => { if (node) topicRows.current.set(row.id, node); else topicRows.current.delete(row.id); }}
                  disabled={locked} data-topic-id={row.id}>
                  <legend><LocalizedMessage message={message("questionnaire.priority", { position: index + 1 })} /></legend>
                  {existing || state.phase !== "listing" ? <p className="pic-questionnaire-row__name">
                    <bdi dir="auto" lang="">{row.name}</bdi>
                    {existing && state.phase === "rating" ? <> — {message("questionnaire.recorded").text}</> : null}</p> :
                  <label className="pic-questionnaire-row__name"><LocalizedMessage message={message("symptom.name")} />
                    <input ref={(node) => { if (node) names.current.set(row.id, node); else names.current.delete(row.id); }}
                      className={INPUT_CONTROL} aria-label={message("symptom.name").text}
                      data-navigation-focus={`${row.id}:name`}
                      aria-invalid={state.invalid && !row.name.trim() || undefined}
                      aria-describedby={state.invalid && !row.name.trim() ? "questionnaire-validation" : undefined}
                      placeholder={message("symptom.placeholder").text} dir="auto" lang="" value={row.name}
                      onChange={(event) => actions.edit(row.id, { name: event.target.value })} />
                  </label>}
                  {!existing && state.phase === "rating" ? <>
                  <label><LocalizedMessage message={message("rating.polarity")} />
                    <select className={INPUT_CONTROL} aria-label={message("rating.polarity").text}
                      value={row.polarity}
                      data-navigation-focus={`${row.id}:polarity`}
                      onChange={(event) => actions.edit(row.id, { polarity: event.target.value as Polarity })}>
                      <option value="negative">{message("rating.negative").text}</option>
                      <option value="positive">{message("rating.positive").text}</option>
                    </select>
                  </label>
                  <div className="pic-questionnaire-row__scale" role="group" aria-label={message(label).text}
                    aria-describedby={row.id + "-endpoints"}>
                    <p>{message(label).text}: <output>{row.intensity ?? message("initial.choose").text}</output></p>
                    <div className="pic-questionnaire-rating-buttons">
                      {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as Intensity[]).map((value) =>
                        <button key={value} className={UTILITY_CONTROL} type="button" aria-pressed={row.intensity === value}
                          aria-invalid={state.invalid && row.intensity === null && value === 1 || undefined}
                          aria-describedby={`${row.id}-endpoints${state.invalid && row.intensity === null ?
                            " questionnaire-validation" : ""}`}
                          data-navigation-focus={`${row.id}:intensity:${value}`}
                          onClick={() => actions.edit(row.id, { intensity: value })}>{value}</button>)}
                    </div>
                  </div>
                  <p id={row.id + "-endpoints"} className="pic-questionnaire-row__endpoints">
                    <LocalizedMessage message={message(row.polarity === "negative"
                      ? "initial.negativeEndpoints" : "initial.positiveEndpoints")} />
                  </p>
                  </> : null}
                  {state.phase === "listing" && !existing ? <button className={UTILITY_CONTROL} type="button"
                    aria-label={topicActionName(locale, message("questionnaire.remove").text, row.name, index + 1)}
                    onClick={() => {
                      const adjacent = actions.remove(row.id);
                      if (adjacent) setFocusId(adjacent); else addButton.current?.focus();
                    }}>{message("questionnaire.remove").text}</button> : null}
                  {state.phase !== "listing" ? <div className="pic-questionnaire-row__moves">
                    {([-1, 1] as const).map((offset) => <button className={UTILITY_CONTROL} type="button" key={offset}
                      aria-label={topicActionName(locale,
                        message(offset === -1 ? "questionnaire.moveUp" : "questionnaire.moveDown").text, row.name, index + 1)}
                      data-move={offset}
                      disabled={locked || (offset === -1 ? index === 0 : index === state.rows.length - 1)}
                      onClick={() => { actions.move(row.id, offset); setMoveFocus({ id: row.id, offset }); }}>
                      {offset === -1 ? <ArrowUp aria-hidden="true" size={20} /> : <ArrowDown aria-hidden="true" size={20} />}
                    </button>)}
                  </div> : null}
                </fieldset>;
              })}
            </div>
          </>}
          <span className="sr-only" role="status">{state.moved === null ? "" :
            <LocalizedMessage message={message("questionnaire.moved", { position: state.moved.position })} />}</span>
          {state.removed !== null && state.phase === "listing" ? <button className={UTILITY_CONTROL} type="button"
            aria-label={topicActionName(locale, message("questionnaire.undo").text,
              state.removed.row.name, state.removed.index + 1)}
            onClick={() => { setFocusId(actions.undo()); }}>
            {message("questionnaire.undo").text}
          </button> : null}
          {state.invalid && (state.existing === null || state.revising) ? <p role="status" id="questionnaire-validation">
            <LocalizedMessage message={message(state.rows.length === 0 ?
              "questionnaire.minimumList" : state.phase === "listing" ?
              "questionnaire.completeNames" : "questionnaire.completeRows")} /></p> : null}
          {state.recovery ? <p role="status"><LocalizedMessage message={message("symptom.recovery")} />{" "}
            <LocalizedMessage message={message("symptom.recoveryHint")} /></p> : null}
        </div>
      </TherapeuticContentCard>
    </form>
  </TherapeuticScreenFrame>;
}
