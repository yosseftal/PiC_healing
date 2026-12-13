import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { COMPANION_GREETING, type CompanionConversation, type CompanionMemoryCollection,
  type CompanionMemoryData, type CompanionMemoryEntry, type CompanionMessage } from "./protocol";
import { CompanionClientError, createCompanionClient } from "./client";
import { InlineLearningContent } from "./InlineLearningContent";
import { compositionRoot } from "../composition-root";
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
  const supabase = compositionRoot.companionAccess.getClient();
  const companion = useMemo(() => supabase === null ? null : createCompanionClient(supabase), [supabase]);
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

  const refreshConversations = useCallback(async () => {
    if (companion === null) return;
    setLoading(true);
    try {
      await companion.checkAccess();
      setConversations(await companion.listConversations());
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "לא ניתן לפתוח את המלווה כרגע.");
    } finally { setLoading(false); }
  }, [companion]);

  useEffect(() => { void refreshConversations(); }, [refreshConversations]);
  useEffect(() => {
    if (conversationId === null || companion === null) { setMessages([]); return; }
    void companion.listMessages(conversationId).then(setMessages).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "לא ניתן לטעון את השיחה.");
    });
  }, [companion, conversationId]);

  async function loadMemory() {
    if (companion === null) return;
    setMemoryBusy(true);
    try { setMemory(await companion.getMemory() ?? emptyMemory); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "לא ניתן לטעון את הזיכרון."); }
    finally { setMemoryBusy(false); }
  }

  async function selectConversation(id: string) {
    const conversationToRefresh = conversationId ?? id;
    setConversationId(id);
    if (companion === null) return;
    try {
      await companion.refreshMemory(conversationToRefresh);
      setMemory(await companion.getMemory() ?? emptyMemory);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "לא ניתן לרענן את הזיכרון.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (content === "" || sending || companion === null) return;
    setSending(true);
    setError(null);
    setStreamingReply("");
    const stableRequestId = requestDraft === content && requestId !== null ? requestId : crypto.randomUUID();
    setRequestId(stableRequestId);
    setRequestDraft(content);
    try {
      const activeTreatmentName = await compositionRoot.companionAccess.getActiveTreatmentName().catch(() => null);
      const result = await companion.send(conversationId, content, activeTreatmentName, stableRequestId, {
        onDelta: (text) => setStreamingReply((current) => current + text),
        onReset: () => setStreamingReply(""),
      });
      setDraft("");
      setRequestId(null);
      setRequestDraft("");
      setStreamingReply("");
      setConversationId(result.conversationId);
      const refreshed = await companion.listMessages(result.conversationId);
      setMessages(refreshed);
      setConversations(await companion.listConversations());
      setMemory(await companion.getMemory() ?? emptyMemory);
    } catch (reason) {
      setStreamingReply("");
      setError(reason instanceof CompanionClientError ? reason.message : "השליחה נכשלה. הטקסט נשאר בטיוטה ואפשר לנסות שוב.");
    } finally { setSending(false); }
  }

  function startNew() {
    if (conversationId !== null && companion !== null) void companion.refreshMemory(conversationId).catch(() => undefined);
    setConversationId(null); setMessages([]); setDraft(""); setRequestId(null); setRequestDraft("");
    setStreamingReply(""); setError(null);
  }

  async function saveMemoryEntry(collection: CompanionMemoryCollection, entry: CompanionMemoryEntry) {
    if (companion === null) return;
    setMemoryBusy(true);
    try { await companion.mergeMemoryEntry(collection, entry); await loadMemory(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "לא ניתן לשמור את הרשומה."); }
    finally { setMemoryBusy(false); }
  }

  async function deleteMemoryEntry(collection: CompanionMemoryCollection, id: string) {
    if (companion === null) return;
    setMemoryBusy(true);
    try { await companion.deleteMemoryEntry(collection, id); await loadMemory(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "לא ניתן למחוק את הרשומה."); }
    finally { setMemoryBusy(false); }
  }

  async function clearMemory() {
    if (companion === null) return;
    setMemoryBusy(true);
    try { await companion.clearMemory(); setMemory(emptyMemory); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "לא ניתן למחוק את הזיכרון."); }
    finally { setMemoryBusy(false); }
  }

  return <main className="companion-screen" dir="rtl" lang="he">
    <header className="companion-header">
      <div><p className="companion-eyebrow">PIC</p><h1>המלווה של PIC</h1>
        <p>שיחה תומכת לצידך. הבחירות והתהליך נשארים בידיך.</p></div>
      <div className="companion-header-actions">
        {authControl}
        <button type="button" onClick={() => { window.location.hash = ""; }}>חזרה ל-PIC</button>
        <button type="button" onClick={() => {
          setMemoryOpen((open) => !open);
          if (!memoryOpen) void loadMemory();
        }}>מה המלווה זוכרת</button>
        <button type="button" onClick={startNew}>שיחה חדשה</button></div>
    </header>
    <div className="companion-layout">
      <aside className="companion-history" aria-label="השיחות שלי">
        <h2>השיחות שלי</h2>
        {conversations.map((conversation) => <button key={conversation.id} type="button"
          className={conversation.id === conversationId ? "selected" : ""}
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
            maxLength={4000} rows={3} placeholder="כתבו כאן…" disabled={sending || companion === null} />
          <button type="submit" disabled={sending || draft.trim() === "" || companion === null}>שליחה</button>
        </form>
      </section>
      {memoryOpen && <section className="companion-memory" aria-label="הזיכרון שלי">
        <header><div><h2>מה המלווה זוכרת</h2>
          <p>המידע הזה מסייע להמשכיות השיחה ואינו רשומת PIC מוסמכת.</p></div>
          <button type="button" className="secondary" disabled={memoryBusy}
            onClick={() => void clearMemory()}>מחיקת כל הזיכרון</button>
        </header>
        {memoryBusy && <p>טוען…</p>}
        {(Object.keys(MEMORY_LABELS) as CompanionMemoryCollection[]).map((collection) => <section key={collection}>
          <h3>{MEMORY_LABELS[collection]}</h3>
          {memory[collection].length === 0 ? <p>אין רשומות.</p> : memory[collection].map((entry) =>
            <MemoryEntryEditor key={entry.id} collection={collection} entry={entry} busy={memoryBusy}
              onSave={(updated) => void saveMemoryEntry(collection, updated)}
              onDelete={() => void deleteMemoryEntry(collection, entry.id)} />)}
        </section>)}
      </section>}
    </div>
  </main>;
}
