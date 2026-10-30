import {
  GroupRevisionConflictError, membershipState, type JointTreatmentMuscleTestResult,
  type Intensity, type Polarity, type SymptomGroup,
} from "pic-engine";
import { inquiryGenerationStore, InquiryOperationCancelled, setInquiryDraft, trackFlowOperation } from "./inquiry-lifecycle";
import type { QuestionnaireWebRecovery } from "./questionnaire-web-recovery";

export interface TopicDraft { id: string; name: string; polarity: Polarity; intensity: Intensity | null }
export interface CompletedTopic extends TopicDraft { intensity: Intensity }
export interface QuestionnaireSubmission { title: string; rows: CompletedTopic[] }
export type QuestionnairePhase = "listing" | "priority" | "rating";
interface QuestionnaireDraft {
  phase: QuestionnairePhase;
  confirmedMembership: string[] | null;
  phaseRevision: number;
  owner: string | null;
  attempted: boolean;
  readOnly: boolean;
  storageUnavailable: boolean;
  title: string;
  rows: TopicDraft[];
  existing: SymptomGroup | null;
  revising: boolean;
  reviewing: boolean;
  answer: JointTreatmentMuscleTestResult | null;
  conflict: boolean;
  busy: boolean;
  recovery: boolean;
  writeRecovery: boolean;
  invalid: boolean;
  moved: { id: string; position: number } | null;
  removed: { row: TopicDraft; index: number } | null;
}
const blankTopic = (): TopicDraft => ({ id: crypto.randomUUID(), name: "", polarity: "negative", intensity: null });
const emptyDraft = (): QuestionnaireDraft => ({
  phase: "listing", confirmedMembership: null, phaseRevision: 0,
  owner: null,
  attempted: false, readOnly: false, storageUnavailable: false,
  title: "", rows: [blankTopic()], existing: null, revising: false, reviewing: false, answer: null,
  conflict: false, busy: false, recovery: false, writeRecovery: false, invalid: false, moved: null, removed: null,
});
const existingAnswer = (group: SymptomGroup) => group.joint_treatment_test_at !== null &&
  membershipState(group).answerMembershipRevision !== null ? group.joint_treatment_muscle_test : null;

/** Tab-lived form data and retry intent; GroupEngine owns all materialized domain values. */
export function createQuestionnaireDraft(deps: {
  owner(): string | null;
  captureAccess(): () => void;
  blocked(): boolean;
  initial?: QuestionnaireWebRecovery | null;
  createSubmission(draft: QuestionnaireSubmission): () => Promise<void>;
  activeGroup(): string | null;
  getGroup(id: string): Promise<SymptomGroup | null>;
  continueExisting(): void;
  editExisting(): void;
  phaseChanged(direction: "forward" | "backward"): void;
  settlePhase(direction: "forward" | "backward"): Promise<boolean>;
  reviewRevision(): void;
  revisionCommitted(group: SymptomGroup): void;
  revisionIdentity(): () => void;
  createRevisionSubmission(
    base: SymptomGroup, rows: CompletedTopic[], answer: JointTreatmentMuscleTestResult,
  ): () => Promise<SymptomGroup>;
  createUnansweredSubmission(base: SymptomGroup, rows: CompletedTopic[]): () => Promise<SymptomGroup>;
  createJointResponse(groupId: string, response: "yes" | "no" | "finalize"): () => Promise<void>;
  jointResponded(response: "yes" | "no" | "finalize"): void;
}) {
  let state = emptyDraft();
  if (deps.initial?.fields) {
    const { fields, owner } = deps.initial;
    const editableGuest = owner === null && !fields.attempted && !fields.revising && deps.initial.groupId === null;
    const named = fields.rows.length > 0 && fields.rows.every((row) => row.name.trim().length > 0);
    const confirmed = deps.initial.schemaVersion === 2 ? deps.initial.confirmedMembership : null;
    const membershipMatches = confirmed !== null && confirmed !== undefined && confirmed.length === fields.rows.length &&
      new Set(confirmed).size === confirmed.length && fields.rows.every((row) => confirmed.includes(row.id));
    const requested = editableGuest && deps.initial.schemaVersion === 2 ? deps.initial.phase : "listing";
    const phase = !named ? "listing" : requested === "rating" && !membershipMatches ? "priority" : requested ?? "listing";
    state = { ...state, ...fields, owner, phase, confirmedMembership: membershipMatches ? confirmed : null,
      readOnly: !editableGuest };
  } else if (deps.initial?.owner) state = { ...state, owner: deps.initial.owner, readOnly: true };
  let revision = 0;
  let retry: (() => Promise<void>) | null = null;
  let retryMutation = false;
  let revisionIdentity: (() => void) | null = null;
  const listeners = new Set<() => void>();
  function update(patch: Partial<QuestionnaireDraft>) {
    state = { ...state, ...patch };
    setInquiryDraft("questionnaire", state.readOnly || state.revising || deps.activeGroup() === null &&
      (state.title.length > 0 || state.rows.length > 1 ||
      state.rows.some((row) => row.name.length > 0 || row.intensity !== null || row.polarity !== "negative")));
    for (const listener of listeners) listener();
  }
  function reset() {
    revision += 1;
    retry = null;
    retryMutation = false;
    revisionIdentity = null;
    state = emptyDraft();
    update({});
  }
  inquiryGenerationStore.subscribe(reset);
  async function run(operation: () => Promise<void>, mutation = true): Promise<boolean> {
    if (state.busy) return false;
    const requestedRevision = revision;
    retry = operation;
    retryMutation = mutation;
    update({ busy: true, recovery: false, writeRecovery: false, attempted: state.attempted || mutation });
    try {
      await operation();
      if (requestedRevision !== revision) return false;
      retry = null;
      return true;
    } catch (error) {
      if (requestedRevision === revision) update({ recovery: true, writeRecovery: mutation,
        conflict: error instanceof GroupRevisionConflictError });
      return false;
    } finally { if (requestedRevision === revision) update({ busy: false }); }
  }
  const identityCurrent = () => {
    try { if (state.readOnly || deps.blocked()) return false; revisionIdentity?.(); return true; } catch { return false; }
  };
  const editable = () => identityCurrent() && !state.busy && !state.recovery &&
    (state.revising || state.existing === null && deps.activeGroup() === null);
  const actions = {
    async loadAnswer() {
      const id = deps.activeGroup();
      const token = revision;
      if (id === null || state.revising || state.existing?.id === id) return;
      try {
        const group = await deps.getGroup(id);
        if (token === revision && identityCurrent() && !state.busy && group !== null)
          update({ existing: group, answer: existingAnswer(group) });
      } catch { /* Viewing a question never turns a failed read into a mandatory write retry. */ }
    },
    respondJoint(response: "yes" | "no" | "finalize") {
      if (!identityCurrent() || state.busy) return Promise.resolve(false);
      if (state.revising && response !== "finalize")
        return actions.answer(response === "yes" ? "together" : "split_suggested");
      if (state.recovery) return retry === null ? Promise.resolve(false) : run(retry, retryMutation);
      const id = deps.activeGroup();
      if (id === null) return Promise.resolve(false);
      const operation = deps.createJointResponse(id, response);
      const token = revision;
      return run(() => trackFlowOperation(async () => {
        await operation();
        if (token !== revision) throw new InquiryOperationCancelled();
        if (response !== "finalize") update({ answer: response === "yes" ? "together" : "split_suggested" });
        deps.jointResponded(response);
      }));
    },
    async beginEdit(phase: QuestionnairePhase = "listing") {
      if (state.busy) return false;
      if (state.revising) {
        if (!identityCurrent()) return false;
        update({ phase, phaseRevision: state.phaseRevision + 1, reviewing: state.recovery && state.reviewing });
        deps.editExisting(); return true;
      }
      const id = deps.activeGroup();
      if (id === null) return false;
      return run(async () => {
        const check = deps.revisionIdentity();
        check();
        const token = revision;
        const group = await deps.getGroup(id);
        check();
        if (token !== revision) throw new InquiryOperationCancelled();
        if (group === null) throw new Error("Group is unavailable");
        revisionIdentity = check;
        update({ owner: deps.owner(), existing: group, title: group.name, rows: group.symptoms.map((row) => ({ ...row })),
          revising: true, reviewing: false, answer: existingAnswer(group), phase, phaseRevision: state.phaseRevision + 1 });
        deps.editExisting();
      }, false);
    },
    answer(answer: JointTreatmentMuscleTestResult) {
      if (!identityCurrent() || !state.revising || !state.reviewing || state.busy) return Promise.resolve(false);
      if (state.recovery) return retry === null ? Promise.resolve(false) : run(retry, retryMutation);
      const operation = deps.createRevisionSubmission(state.existing!, state.rows as CompletedTopic[], answer);
      update({ answer });
      return run(async () => {
        const committed = await operation();
        update({ existing: committed, rows: committed.symptoms.map((row) => ({ ...row })), revising: false });
        deps.revisionCommitted(committed);
      });
    },
    async reviewConflict() {
      if (!identityCurrent() || !state.conflict || state.busy || state.existing === null) return false;
      const oldIds = new Set(state.existing.symptoms.map((row) => row.id));
      const additions = state.rows.filter((row) => !oldIds.has(row.id));
      const token = revision;
      update({ busy: true });
      try {
        const group = await deps.getGroup(state.existing.id);
        if (token !== revision || !identityCurrent() || group === null) return false;
        retry = null;
        const sameMembership = group.symptoms.length === oldIds.size &&
          group.symptoms.every((row) => oldIds.has(row.id));
        const canonicalRows = new Map(group.symptoms.map((row) => [row.id, row]));
        const rows = sameMembership ? state.rows.map((row) => canonicalRows.get(row.id) ?? row) :
          [...group.symptoms, ...additions.filter((row) => !canonicalRows.has(row.id))];
        update({ existing: group, rows, recovery: false, writeRecovery: false, conflict: false,
          phase: sameMembership ? state.phase : "priority", phaseRevision: state.phaseRevision + 1,
          answer: additions.length === 0 ? existingAnswer(group) : null, reviewing: false });
        deps.editExisting();
        return true;
      } catch { return false; }
      finally { if (token === revision) update({ busy: false }); }
    },
    async nextPhase() {
      if (!editable() || state.phase === "rating") return false;
      if (state.rows.length === 0 || state.rows.some((row) => !row.name.trim())) {
        update({ invalid: true }); return false;
      }
      const epoch = state.phaseRevision;
      const check = deps.captureAccess();
      if (!await deps.settlePhase("forward") || !editable() || epoch !== state.phaseRevision) return false;
      try { check(); } catch { return false; }
      update({ phase: state.phase === "listing" ? "priority" : "rating",
        confirmedMembership: state.phase === "priority" ? state.rows.map((row) => row.id) : state.confirmedMembership,
        phaseRevision: state.phaseRevision + 1, invalid: false, removed: null });
      deps.phaseChanged("forward");
      return true;
    },
    async backPhase() {
      if (!identityCurrent() || state.busy || state.recovery || state.phase === "listing") return false;
      const epoch = state.phaseRevision;
      const check = deps.captureAccess();
      if (!await deps.settlePhase("backward") || !identityCurrent() || epoch !== state.phaseRevision) return false;
      try { check(); } catch { return false; }
      update({ phase: state.phase === "rating" ? "priority" : "listing",
        phaseRevision: state.phaseRevision + 1, invalid: false });
      deps.phaseChanged("backward");
      return true;
    },
    setTitle(title: string) { if (editable() && state.phase === "listing") update({ title, owner: deps.owner() }); },
    edit(id: string, patch: Partial<Omit<TopicDraft, "id">>) {
      const allowed = state.phase === "listing" ? Object.keys(patch).every((key) => key === "name") :
        state.phase === "rating" && Object.keys(patch).every((key) => key === "polarity" || key === "intensity");
      if (allowed && editable() && !state.existing?.symptoms.some((row) => row.id === id))
        update({ owner: deps.owner(), answer: null, rows: state.rows.map((row) => row.id === id ? { ...row, ...patch } : row) });
    },
    add() {
      if (!editable() || state.phase !== "listing") return null;
      const row = blankTopic();
      update({ rows: [...state.rows, row], answer: null, reviewing: false, removed: null, confirmedMembership: null });
      return row.id;
    },
    remove(id: string) {
      if (!editable() || state.phase !== "listing" || state.existing?.symptoms.some((row) => row.id === id)) return null;
      const index = state.rows.findIndex((row) => row.id === id);
      if (index < 0) return null;
      const removed = { row: state.rows[index]!, index };
      const rows = state.rows.filter((row) => row.id !== id);
      update({ rows, answer: null, reviewing: false, invalid: rows.length === 0, removed, confirmedMembership: null });
      return rows[Math.min(index, rows.length - 1)]?.id ?? null;
    },
    undo() {
      if (!editable() || state.phase !== "listing" || state.removed === null) return null;
      const { row, index } = state.removed;
      const rows = [...state.rows];
      rows.splice(index, 0, row);
      update({ rows, answer: null, reviewing: false, invalid: false, removed: null });
      return row.id;
    },
    move(id: string, offset: -1 | 1) {
      if (!editable() || state.phase === "listing") return;
      const from = state.rows.findIndex((row) => row.id === id);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= state.rows.length) return;
      const rows = [...state.rows];
      const [row] = rows.splice(from, 1);
      rows.splice(to, 0, row!);
      update({ rows, moved: { id, position: to + 1 } });
    },
    load() {
      const id = deps.activeGroup();
      if (id === null || state.existing?.id === id || state.busy || state.recovery) return Promise.resolve(false);
      const requestedRevision = revision;
      return run(() => trackFlowOperation(async () => {
        const group = await deps.getGroup(id);
        if (requestedRevision !== revision) throw new InquiryOperationCancelled();
        if (group === null) throw new Error("Group is unavailable");
        update({ existing: group, answer: existingAnswer(group) });
      }, "read"), false);
    },
    retry() { return retry === null ? Promise.resolve(false) : run(retry, retryMutation); },
    finish() {
      if (!identityCurrent() || state.busy) return Promise.resolve(false);
      if (state.recovery && retry !== null) return run(retry, retryMutation);
      if (state.existing !== null && !state.revising) {
        if (state.existing.symptoms.length) {
          deps.continueExisting();
          return Promise.resolve(true);
        }
        update({ invalid: true });
        return Promise.resolve(false);
      }
      if (state.phase !== "rating" || state.rows.length === 0) return Promise.resolve(false);
      const rows: CompletedTopic[] = [];
      for (const row of state.rows) {
        if (state.existing?.symptoms.some((old) => old.id === row.id)) { rows.push(row as CompletedTopic); continue; }
        if (!row.name.trim() || row.intensity === null || !Number.isInteger(row.intensity) ||
          row.intensity < 1 || row.intensity > 10) {
          update({ invalid: true });
          return Promise.resolve(false);
        }
        rows.push({ ...row, name: row.name.trim(), intensity: row.intensity });
      }
      update({ invalid: false });
      if (state.revising && state.existing !== null) {
        const base = state.existing;
        const hasAdditions = rows.some((row) => !base.symptoms.some((old) => old.id === row.id));
        if (hasAdditions && base.joint_treatment_muscle_test !== null) {
          update({ rows, reviewing: true }); deps.reviewRevision(); return Promise.resolve(true);
        }
        const operation = deps.createUnansweredSubmission(base, rows);
        return run(async () => {
          const committed = await operation();
          update({ existing: committed, rows: committed.symptoms.map((row) => ({ ...row })), revising: false });
          deps.continueExisting();
        });
      }
      return run(deps.createSubmission({ title: state.title.trim(), rows }));
    },
  };
  update({});
  return {
    store: {
      getSnapshot: () => state,
      subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    },
    reset,
    storageStatus(saved: boolean) {
      if (state.storageUnavailable === !saved) return;
      state = { ...state, storageUnavailable: !saved };
      for (const listener of listeners) listener();
    },
    /** Old event handlers keep their generation and cannot operate on a replacement inquiry. */
    actionsFor(generation: number) {
      const access = deps.captureAccess();
      const phaseRevision = state.phaseRevision;
      const current = () => {
        if (generation !== inquiryGenerationStore.getSnapshot() || deps.blocked() || state.readOnly) return false;
        try { access(); return true; } catch { return false; }
      };
      const inPhase = () => current() && phaseRevision === state.phaseRevision;
      return {
        respondJoint: (response: "yes" | "no" | "finalize") => inPhase() ?
          actions.respondJoint(response) : Promise.resolve(false),
        beginEdit: (phase?: QuestionnairePhase) => inPhase() ? actions.beginEdit(phase) : Promise.resolve(false),
        answer: (answer: JointTreatmentMuscleTestResult) => inPhase() ? actions.answer(answer) : Promise.resolve(false),
        reviewConflict: () => current() ? actions.reviewConflict() : Promise.resolve(false),
        nextPhase: () => inPhase() && actions.nextPhase(),
        backPhase: () => inPhase() && actions.backPhase(),
        setTitle: (title: string) => { if (inPhase()) actions.setTitle(title); },
        edit: (id: string, patch: Partial<Omit<TopicDraft, "id">>) => { if (inPhase()) actions.edit(id, patch); },
        add: () => inPhase() ? actions.add() : null,
        remove: (id: string) => inPhase() ? actions.remove(id) : null,
        undo: () => inPhase() ? actions.undo() : null,
        move: (id: string, offset: -1 | 1) => { if (inPhase()) actions.move(id, offset); },
        load: () => current() ? actions.load() : Promise.resolve(false),
        loadAnswer: () => current() ? actions.loadAnswer() : Promise.resolve(),
        retry: () => current() ? actions.retry() : Promise.resolve(false),
        finish: () => inPhase() ? actions.finish() : Promise.resolve(false),
      };
    },
  };
}
