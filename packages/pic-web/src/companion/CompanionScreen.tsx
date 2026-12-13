import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { COMPANION_GREETING, type CompanionConversation, type CompanionMemoryCollection,
  type CompanionMemoryData, type CompanionMemoryEntry, type CompanionMessage } from "./protocol";
import { CompanionClientError, createCompanionClient } from "./client";
import { InlineLearningContent } from "./InlineLearningContent";
import { compositionRoot } from "../composition-root";
import { useAuthActions, useAuthIdentity } from "../session-engine-context";
import { useAuthPromptRequest } from "../auth-prompt-context";
import "./companion.css";

const MEMORY_LABELS: Record<CompanionMemoryCollection, string> = {
  decisions: "בחירות והחלטות",
  preferences: "העדפות עבודה",
  dated_ratings: "דירוגים לפי תאריך",
  agreements: "הסכמות",
  practices: "תרגולים וטיפולים בהטמעה",
  journal: "יומן יומי",
};

const MEMORY_FIELD_LABELS: Record<string, string> = {
  text: "תוכן", topic: "נושא", topic_id: "מזהה נושא", scale: "סולם", value: "דירוג", rated_at: "תאריך דירוג",
  name: "שם", space: "מרחב", essence: "מהות", practice: "תרגול", perDay: "פעמים ביום", duration: "משך",
  start: "תאריך התחלה", checkDate: "תאריך בדיקה", notes: "הערות", status: "מצב", date: "תאריך",
};

function MemoryEntryEditor(props: { collection: CompanionMemoryCollection; entry: CompanionMemoryEntry;
  onSave: (entry: CompanionMemoryEntry) => void; onDelete: () => void; busy: boolean }) {
  const editable = props.collection !== "journal";
  const [fields, setFields] = useState<Record<string, string>>(() => Object.fromEntries(
    Object.entries(props.entry).filter(([key]) => !["id", "updated_at", "source"].includes(key))
      .map(([key, value]) => [key, String(value ?? "")]),
  ));
  const dirty = Object.entries(fields).some(([key, value]) => String(props.entry[key] ?? "") !== value);
  return <article className="companion-memory-entry">
    <div className="companion-memory-fields">
      {Object.entries(fields).map(([key, value]) => <label key={key}>
        {MEMORY_FIELD_LABELS[key] ?? key}
        {editable ? <textarea value={value} rows={value.length > 90 ? 3 : 1}
          onChange={(event) => setFields((current) => ({ ...current, [key]: event.target.value }))} /> :
          <p>{value || "—"}</p>}
      </label>)}
    </div>
    <small>עודכן: {new Date(props.entry.updated_at).toLocaleDateString("he-IL")}</small>
    <div className="companion-memory-actions">
      {editable && <button type="button" disabled={!dirty || props.busy} onClick={() => props.onSave({
        ...props.entry, ...fields, updated_at: new Date().toISOString(),
      })}>שמירת תיקון</button>}
      <button type="button" className="secondary" disabled={props.busy} onClick={props.onDelete}>מחיקה</button>
    </div>
  </article>;
}

const emptyMemory: CompanionMemoryData = {
  decisions: [], preferences: [], dated_ratings: [], agreements: [], practices: [], journal: [],
};

export function CompanionScreen({ authControl }: { authControl?: ReactNode } = {}) {
  const identity = useAuthIdentity();
  const authActions = useAuthActions();
  const requestAuthPrompt = useAuthPromptRequest();
  const supabase = compositionRoot.companionAccess.getClient();
  const companion = useMemo(() => supabase === null ? null : createCompanionClient(supabase), [supabase]);
  const scopeGeneration = identity.scopeGeneration;
  const previousScope = useRef(scopeGeneration);
  const requestController = useRef(new AbortController());
  const currentRequest = () => {
    const currentIdentity = compositionRoot.authPresentationStore.getSnapshot();
    return !requestController.current.signal.aborted && currentIdentity.status === "verified" &&
      currentIdentity.scopeGeneration === scopeGeneration && currentIdentity.sessionOwner === identity.sessionOwner;
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<CompanionConversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<CompanionMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);
  const [requestDraft, setRequestDraft] = useState("");
  const [streamingReply, setStreamingReply] = useState("");
  const [sending, setSending] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [memory, setMemory] = useState<CompanionMemoryData>(emptyMemory);
  const [memoryBusy, setMemoryBusy] = useState(false);
  const [accessState, setAccessState] = useState<"checking" | "allowed" | "denied" | "error" | "signed-out">(
    "checking",
  );
  const [identityActionBusy, setIdentityActionBusy] = useState(false);
  const [identityActionError, setIdentityActionError] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (previousScope.current === scopeGeneration) return;
    requestController.current.abort();
    requestController.current = new AbortController();
    previousScope.current = scopeGeneration;
    setLoading(identity.status === "verified");
    setAccessState(identity.status === "verified" ? "checking" : "signed-out");
    setError(null);
    setIdentityActionError(null);
    setConversations([]);
    setConversationId(null);
    setMessages([]);
    setDraft("");
    setRequestId(null);
    setRequestDraft("");
    setStreamingReply("");
    setSending(false);
    setMemoryOpen(false);
    setMemory(emptyMemory);
    setMemoryBusy(false);
  }, [identity.status, scopeGeneration]);

  useEffect(() => () => requestController.current.abort(), []);

  const refreshConversations = useCallback(async () => {
    if (identity.status !== "verified") return;
    if (companion === null) {
      setLoading(false);
      setAccessState("error");
      setError("לא ניתן לבדוק את הגישה כרגע. אפשר לנסות שוב.");
      return;
    }
    const signal = requestController.current.signal;
    setLoading(true);
    setAccessState("checking");
    setError(null);
    try {
      await companion.checkAccess(signal);
      if (!currentRequest()) return;
      setAccessState("allowed");
      setConversations(await companion.listConversations(signal));
      if (currentRequest()) setError(null);
    } catch (reason) {
      if (currentRequest()) {
        if (reason instanceof CompanionClientError && reason.code === "not_allowed") {
          setAccessState("denied");
          setConversations([]);
          setConversationId(null);
          setMessages([]);
          setDraft("");
          setRequestId(null);
          setRequestDraft("");
          setStreamingReply("");
          setSending(false);
          setMemoryOpen(false);
          setMemory(emptyMemory);
          setMemoryBusy(false);
          setError(null);
        } else {
          setAccessState("error");
          setError("לא ניתן לבדוק את הגישה כרגע. אפשר לנסות שוב.");
        }
      }
    } finally { if (currentRequest()) setLoading(false); }
  }, [companion, identity.status, scopeGeneration]);

  async function handleIdentityAction(switchAccount: boolean) {
    if (identityActionBusy) return;
    setIdentityActionBusy(true);
    setIdentityActionError(null);
    try {
      await authActions.signOut();
      if (switchAccount && !requestAuthPrompt()) {
        setIdentityActionError("לא ניתן לפתוח את מסך ההתחברות כרגע. אפשר לנסות שוב.");
      }
    } catch {
      setIdentityActionError("לא הצלחנו לנתק את החשבון כרגע. אפשר לנסות שוב.");
    } finally {
      setIdentityActionBusy(false);
    }
  }

  useEffect(() => { void refreshConversations(); }, [refreshConversations]);
  useEffect(() => {
    if (conversationId === null || companion === null) { setMessages([]); return; }
    if (identity.status !== "verified") return;
    const signal = requestController.current.signal;
    void companion.listMessages(conversationId, signal).then((nextMessages) => {
      if (currentRequest()) setMessages(nextMessages);
    }).catch((reason: unknown) => {
      if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן לטעון את השיחה.");
    });
  }, [companion, conversationId, identity.status, scopeGeneration]);

  async function loadMemory() {
    if (companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    setMemoryBusy(true);
    try {
      const nextMemory = await companion.getMemory(signal);
      if (currentRequest()) setMemory(nextMemory ?? emptyMemory);
    } catch (reason) {
      if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן לטעון את הזיכרון.");
    } finally { if (currentRequest()) setMemoryBusy(false); }
  }

  async function selectConversation(id: string) {
    const conversationToRefresh = conversationId ?? id;
    setConversationId(id);
    if (companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    try {
      await companion.refreshMemory(conversationToRefresh, signal);
      if (!currentRequest()) return;
      setMemory(await companion.getMemory(signal) ?? emptyMemory);
    } catch (reason) {
      if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן לרענן את הזיכרון.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (content === "" || sending || companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    setSending(true);
    setError(null);
    setStreamingReply("");
    const stableRequestId = requestDraft === content && requestId !== null ? requestId : crypto.randomUUID();
    setRequestId(stableRequestId);
    setRequestDraft(content);
    try {
      const activeTreatmentName = await compositionRoot.companionAccess.getActiveTreatmentName().catch(() => null);
      if (!currentRequest()) return;
      const result = await companion.send(conversationId, content, activeTreatmentName, stableRequestId, {
        onDelta: (text) => { if (currentRequest()) setStreamingReply((current) => current + text); },
        onReset: () => { if (currentRequest()) setStreamingReply(""); },
      }, signal);
      if (!currentRequest()) return;
      setDraft("");
      setRequestId(null);
      setRequestDraft("");
      setStreamingReply("");
      setConversationId(result.conversationId);
      const refreshed = await companion.listMessages(result.conversationId, signal);
      if (!currentRequest()) return;
      setMessages(refreshed);
      setConversations(await companion.listConversations(signal));
      if (!currentRequest()) return;
      setMemory(await companion.getMemory(signal) ?? emptyMemory);
    } catch (reason) {
      if (currentRequest()) {
        setStreamingReply("");
        setError(reason instanceof CompanionClientError ? reason.message : "השליחה נכשלה. הטקסט נשאר בטיוטה ואפשר לנסות שוב.");
      }
    } finally { if (currentRequest()) setSending(false); }
  }

  function startNew() {
    if (conversationId !== null && companion !== null && identity.status === "verified") {
      void companion.refreshMemory(conversationId, requestController.current.signal).catch(() => undefined);
    }
    setConversationId(null); setMessages([]); setDraft(""); setRequestId(null); setRequestDraft("");
    setStreamingReply(""); setError(null);
  }

  async function saveMemoryEntry(collection: CompanionMemoryCollection, entry: CompanionMemoryEntry) {
    if (companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    setMemoryBusy(true);
    try { await companion.mergeMemoryEntry(collection, entry, signal); if (currentRequest()) await loadMemory(); }
    catch (reason) { if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן לשמור את הרשומה."); }
    finally { if (currentRequest()) setMemoryBusy(false); }
  }

  async function deleteMemoryEntry(collection: CompanionMemoryCollection, id: string) {
    if (companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    setMemoryBusy(true);
    try { await companion.deleteMemoryEntry(collection, id, signal); if (currentRequest()) await loadMemory(); }
    catch (reason) { if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן למחוק את הרשומה."); }
    finally { if (currentRequest()) setMemoryBusy(false); }
  }

  async function clearMemory() {
    if (companion === null || identity.status !== "verified") return;
    const signal = requestController.current.signal;
    setMemoryBusy(true);
    try { await companion.clearMemory(signal); if (currentRequest()) setMemory(emptyMemory); }
    catch (reason) { if (currentRequest()) setError(reason instanceof Error ? reason.message : "לא ניתן למחוק את הזיכרון."); }
    finally { if (currentRequest()) setMemoryBusy(false); }
  }

  return <main className="companion-screen" dir="rtl" lang="he">
    <header className="companion-header">
      <div><p className="companion-eyebrow">PIC</p><h1>המלווה של PIC</h1>
        <p>שיחה תומכת לצידך. הבחירות והתהליך נשארים בידיך.</p></div>
      <div className="companion-header-actions">
        {authControl}
        <button type="button" onClick={() => { window.location.hash = ""; }}>חזרה ל-PIC</button>
        {accessState === "allowed" && <><button type="button" onClick={() => {
          setMemoryOpen((open) => !open);
          if (!memoryOpen) void loadMemory();
        }} disabled={identity.status !== "verified"}>מה המלווה זוכרת</button>
        <button type="button" onClick={startNew}>שיחה חדשה</button></>}</div>
    </header>
    {identity.status === "checking" ? <section className="companion-access-state" role="status" aria-live="polite">
      בודקת את מצב ההתחברות…
    </section> : null}
    {identity.status === "verified" && accessState === "checking" ? <section className="companion-access-state"
      role="status" aria-live="polite">בודקת גישה למלווה…</section> : null}
    {accessState === "denied" && identity.status === "verified" ? <section className="companion-denial"
      role="region" aria-labelledby="companion-denial-title">
      <h2 id="companion-denial-title">הגישה למלווה</h2>
      <p>תודה שהתעניינת במלווה של PIC. המערכת נמצאת כעת בשלבי פיתוח פעילים.</p>
      <p>בשלב הזה הגישה למלווה מוגבלת לנסייניות מורשות בלבד.</p>
      <p>כדי לבקש הרשאת נסיינית, פני לסיגל.</p>
      {identityActionError && <p role="alert" className="companion-error">{identityActionError}</p>}
      <div className="companion-denial-actions">
        <button type="button" disabled={identityActionBusy} onClick={() => void handleIdentityAction(false)}>
          התנתקות
        </button>
        <button type="button" className="secondary" disabled={identityActionBusy}
          onClick={() => void handleIdentityAction(true)}>החלפת חשבון</button>
      </div>
    </section> : null}
    {accessState === "error" && identity.status === "verified" ? <section className="companion-access-state"
      aria-labelledby="companion-access-error" aria-live="polite">
      <h2 id="companion-access-error">המלווה אינה זמינה כרגע</h2>
      <p role="alert">{error ?? "לא ניתן לבדוק את הגישה כרגע. אפשר לנסות שוב."}</p>
      <button type="button" onClick={() => void refreshConversations()} disabled={loading}>ניסיון נוסף</button>
    </section> : null}
    {identity.status !== "verified" && identity.status !== "checking" ? <section className="companion-access-state"
      aria-live="polite">
      <p role="status">כדי להמשיך, התחברי לחשבון PIC דרך הכפתור שבכותרת.</p>
      {identityActionError && <p role="alert">{identityActionError}</p>}
    </section> : null}
    {accessState === "allowed" && identity.status === "verified" && <div className="companion-layout">
      <aside className="companion-history" aria-label="השיחות שלי">
        <h2>השיחות שלי</h2>
        {conversations.map((conversation) => <button key={conversation.id} type="button"
          className={conversation.id === conversationId ? "selected" : ""}
          disabled={identity.status !== "verified"}
          onClick={() => void selectConversation(conversation.id)}>{conversation.title || "שיחה ללא כותרת"}</button>)}
        {loading && <p>טוען…</p>}
      </aside>
      <section className="companion-chat" aria-label="שיחה עם המלווה">
        <div className="companion-safety">
          המלווה הוא כלי בינה מלאכותית ואינו רופא או מטפל. בסכנה מיידית: מד״א 101, ער״ן 1201.
        </div>
        <div className="companion-messages" aria-live="polite">
          {messages.length === 0 && <article className="companion-bubble assistant">{COMPANION_GREETING}</article>}
          {messages.map((message) => <article key={message.id}
            className={`companion-bubble ${message.role}`}>{message.role === "assistant"
              ? <InlineLearningContent text={message.content} /> : message.content}</article>)}
          {streamingReply !== "" && <article className="companion-bubble assistant provisional"
            aria-label="תשובה זמנית בזרימה"><small>תשובה זמנית · עדיין לא נשמרה</small>
              <div><InlineLearningContent text={streamingReply} /></div></article>}
          {sending && <p className="companion-status">המלווה חושבת…</p>}
        </div>
        {error && <div role="alert" className="companion-error">{error}</div>}
        {supabase === null ? <p role="alert">נדרשת התחברות לחשבון PIC כדי להשתמש במלווה.</p> : null}
        <form onSubmit={(event) => void submit(event)} className="companion-compose">
          <label htmlFor="companion-message">ההודעה שלך</label>
          <textarea id="companion-message" value={draft} onChange={(event) => {
            setDraft(event.target.value);
            if (event.target.value.trim() !== requestDraft) { setRequestId(null); setRequestDraft(""); }
          }}
            maxLength={4000} rows={3} placeholder="כתבו כאן…"
            disabled={sending || companion === null || identity.status !== "verified"} />
          <button type="submit" disabled={sending || draft.trim() === "" || companion === null ||
            identity.status !== "verified"}>שליחה</button>
        </form>
      </section>
      {memoryOpen && <section className="companion-memory" aria-label="הזיכרון שלי">
        <header><div><h2>מה המלווה זוכרת</h2>
          <p>המידע הזה מסייע להמשכיות השיחה ואינו רשומת PIC מוסמכת.</p></div>
          <button type="button" className="secondary" disabled={memoryBusy || identity.status !== "verified"}
            onClick={() => void clearMemory()}>מחיקת כל הזיכרון</button>
        </header>
        {memoryBusy && <p>טוען…</p>}
        {(Object.keys(MEMORY_LABELS) as CompanionMemoryCollection[]).map((collection) => <section key={collection}>
          <h3>{MEMORY_LABELS[collection]}</h3>
          {memory[collection].length === 0 ? <p>אין רשומות.</p> : memory[collection].map((entry) =>
            <MemoryEntryEditor key={entry.id} collection={collection} entry={entry}
              busy={memoryBusy || identity.status !== "verified"}
              onSave={(updated) => void saveMemoryEntry(collection, updated)}
              onDelete={() => void deleteMemoryEntry(collection, entry.id)} />)}
        </section>)}
      </section>}
    </div>}
  </main>;
}
