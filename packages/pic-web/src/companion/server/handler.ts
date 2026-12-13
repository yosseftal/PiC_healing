import { MAX_USER_MESSAGE_CHARS, type CompanionErrorCode, type CompanionRequest,
  type CompanionResponse, type CompanionSendComplete } from "../protocol.js";
import { createAnthropicProvider } from "./anthropic-provider.js";
import { loadKnowledgeIndex, type KnowledgeIndex } from "./knowledge.js";
import { ModelProviderError, type ModelProvider, type ModelRequest, type ModelTurn } from "./model-provider.js";
import { buildPrompt, GET_TREATMENT_TOOL, SEARCH_HISTORY_TOOL, withTransientFocusReminder,
  type HistoryMessage } from "./prompt.js";
import { boundHistoryExcerpts, EMPTY_MEMORY, parseMemoryPatch, parseStoredMemory, type HistoryExcerpt } from "./memory.js";
import type { CompanionMemoryData } from "../protocol.js";
import { createSupabaseRest, SupabaseRestError, type SupabaseRest } from "./supabase-rest.js";

export interface CompanionEnv {
  [key: string]: string | undefined;
  ANTHROPIC_API_KEY?: string;
  SUPABASE_URL?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  COMPANION_MODEL?: string;
  COMPANION_ALLOWED_EMAILS?: string;
  COMPANION_OPEN_TO_ALL?: string;
  COMPANION_DAILY_MESSAGE_LIMIT?: string;
  COMPANION_KNOWLEDGE_BUCKET?: string;
  COMPANION_KNOWLEDGE_OBJECT?: string;
}

export interface CompanionDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
  provider?: ModelProvider;
  loadIndex?: () => Promise<KnowledgeIndex>;
}

interface MessageRow extends HistoryMessage { created_at: string; id: string }
interface ConversationRow { id: string }

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HISTORY_LIMIT = 50;
const DEFAULT_DAILY_LIMIT = 150;
const TOOL_ROUNDS = 3;
class CompanionFailure extends Error {
  constructor(readonly code: CompanionErrorCode, readonly status: number) {
    super(code);
  }
}

function json(body: CompanionResponse, status = 200): Response {
  return new Response(JSON.stringify(body), { status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

function fail(code: CompanionErrorCode, status: number): never {
  throw new CompanionFailure(code, status);
}

type CompanionStreamEvent = "delta" | "reset" | "complete" | "error";
type StreamEmitter = (event: CompanionStreamEvent, data: Record<string, unknown>) => void;

function streamFrame(event: CompanionStreamEvent, data: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function streamResponse(request: Request, run: (emit: StreamEmitter, signal: AbortSignal) => Promise<void>): Response {
  const aborter = new AbortController();
  const abortFromRequest = () => aborter.abort();
  if (request.signal.aborted) aborter.abort();
  else request.signal.addEventListener("abort", abortFromRequest, { once: true });
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const emit: StreamEmitter = (event, data) => {
        if (aborter.signal.aborted) return;
        try { controller.enqueue(streamFrame(event, data)); } catch { aborter.abort(); }
      };
      void run(emit, aborter.signal).catch((error: unknown) => {
        if (aborter.signal.aborted) return;
        const code: CompanionErrorCode = error instanceof CompanionFailure ? error.code :
          error instanceof SupabaseRestError && error.status === 401 ? "unauthenticated" : "upstream_error";
        console.error("companion: stream failed", error instanceof SupabaseRestError ? "database" : "upstream");
        emit("error", { ok: false, error: code });
      }).finally(() => {
        request.signal.removeEventListener("abort", abortFromRequest);
        if (!aborter.signal.aborted) controller.close();
      });
    },
    cancel() { aborter.abort(); },
  });
  return new Response(body, { status: 200, headers: {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
    "x-accel-buffering": "no",
  } });
}

function parseRequest(raw: unknown): CompanionRequest {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) fail("bad_request", 400);
  const value = raw as Record<string, unknown>;
  if (value.action === "access") return { action: "access" };
  if (value.action === "refresh_memory") {
    if (typeof value.conversationId !== "string" || !UUID_PATTERN.test(value.conversationId)) fail("bad_request", 400);
    return { action: "refresh_memory", conversationId: value.conversationId };
  }
  if (value.action !== "send") fail("bad_request", 400);
  const message = typeof value.message === "string" ? value.message.trim() : "";
  const id = value.conversationId;
  const active = value.activeTreatmentName;
  if (message === "" || message.length > MAX_USER_MESSAGE_CHARS ||
    typeof value.requestId !== "string" || !UUID_PATTERN.test(value.requestId) ||
    (id !== null && id !== undefined && !(typeof id === "string" && UUID_PATTERN.test(id))) ||
    (active !== null && active !== undefined && (typeof active !== "string" || active.length > 300))) {
    fail("bad_request", 400);
  }
  return { action: "send", conversationId: typeof id === "string" ? id : null, requestId: value.requestId, message,
    activeTreatmentName: typeof active === "string" ? active : null };
}

function allowed(env: CompanionEnv, email: string | null): boolean {
  if (env.COMPANION_OPEN_TO_ALL === "true") return true;
  if (email === null) return false;
  const emails = (env.COMPANION_ALLOWED_EMAILS ?? "").split(",").map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return emails.includes(email.toLowerCase());
}

function dailyLimit(env: CompanionEnv): number {
  const value = Number(env.COMPANION_DAILY_MESSAGE_LIMIT ?? DEFAULT_DAILY_LIMIT);
  return Number.isSafeInteger(value) && value > 0 ? Math.min(value, 5000) : DEFAULT_DAILY_LIMIT;
}

async function readHistory(db: SupabaseRest, conversationId: string): Promise<HistoryMessage[]> {
  const query = `select=role,content,created_at,id&conversation_id=eq.${conversationId}` +
    `&order=created_at.desc,id.desc&limit=${HISTORY_LIMIT}`;
  const rows = await db.select<MessageRow>("companion_messages", query);
  return rows.reverse().map((row) => ({ role: row.role, content: row.content, createdAt: Date.parse(row.created_at) }));
}

async function requireConversation(db: SupabaseRest, id: string): Promise<void> {
  const rows = await db.select<ConversationRow>("companion_conversations", `select=id&id=eq.${id}&limit=1`);
  if (rows.length === 0) fail("not_found", 404);
}

interface ExchangeRequestRow {
  request_id: string;
  conversation_id: string;
  user_message_id: string;
  assistant_message_id: string;
}

interface PersistedExchange extends CompanionSendComplete { userMessage: string }

async function findCompletedExchange(db: SupabaseRest, requestId: string, submittedText: string): Promise<PersistedExchange | null> {
  const exchanges = await db.select<ExchangeRequestRow>("companion_exchange_requests",
    `select=request_id,conversation_id,user_message_id,assistant_message_id&request_id=eq.${requestId}&limit=1`);
  const exchange = exchanges[0];
  if (exchange === undefined) return null;
  const messages = await db.select<MessageRow>("companion_messages",
    `select=id,role,content,created_at&id=in.(${exchange.user_message_id},${exchange.assistant_message_id})`);
  const user = messages.find((message) => message.id === exchange.user_message_id);
  const assistant = messages.find((message) => message.id === exchange.assistant_message_id);
  if (user === undefined || assistant === undefined) fail("upstream_error", 502);
  if (user.content !== submittedText) fail("bad_request", 409);
  const assistantCount = await db.count("companion_messages",
    `select=id&conversation_id=eq.${exchange.conversation_id}&role=eq.assistant`);
  return { ok: true, action: "send", conversationId: exchange.conversation_id, reply: assistant.content,
    assistantCount, userMessage: user.content };
}

interface PersistExchangeResult {
  conversation_id: string;
  reply: string;
  assistant_count: number;
  replayed: boolean;
}

async function persistExchange(db: SupabaseRest, input: Extract<CompanionRequest, { action: "send" }>,
  reply: string, sentAt: number, repliedAt: number): Promise<CompanionSendComplete> {
  const saved = await db.rpc<PersistExchangeResult>("companion_persist_exchange", {
    p_request_id: input.requestId,
    p_conversation_id: input.conversationId,
    p_title: input.message.replace(/\s+/g, " ").slice(0, 40),
    p_user_content: input.message,
    p_assistant_content: reply,
    p_sent_at: new Date(sentAt).toISOString(),
    p_replied_at: new Date(Math.max(repliedAt, sentAt + 1)).toISOString(),
  });
  if (saved === undefined || typeof saved.conversation_id !== "string" || typeof saved.reply !== "string" ||
    typeof saved.assistant_count !== "number") fail("upstream_error", 502);
  return { ok: true, action: "send", conversationId: saved.conversation_id, reply: saved.reply,
    assistantCount: saved.assistant_count };
}

interface MemoryRow { memory_data: unknown }

async function readMemory(db: SupabaseRest): Promise<CompanionMemoryData> {
  const rows = await db.select<MemoryRow>("companion_memory", "select=memory_data&limit=1");
  return parseStoredMemory(rows[0]?.memory_data ?? EMPTY_MEMORY);
}

async function refreshStructuredMemory(provider: ModelProvider, db: SupabaseRest, conversationId: string,
  history: HistoryMessage[], now: number): Promise<void> {
  if (history.length < 2) return;
  const existing = await readMemory(db);
  const context = history.slice(-50).map((message) =>
    `${message.role === "user" ? "User" : "Companion"}: ${message.content}`).join("\n\n");
  const response = await provider.complete({
    tier: "quick",
    system: [{ cacheable: false, text: [
      "Extract a partial structured memory update from this PIC Companion conversation.",
      "Only include facts explicitly stated by the user or actions clearly completed in the conversation.",
      "Do not infer, diagnose, choose test results, or claim treatment completion.",
      "Return JSON only, with arrays decisions, preferences, dated_ratings, agreements, practices, and journal.",
      "Each entry must use the matching existing id when updating an entry; omit id for a new entry.",
      "Return only new or changed entries. Never remove, summarize away, or rewrite unrelated existing entries.",
      "Keep chosen goals, phrases, and mantras verbatim. Use status 'בהטמעה' or 'הסתיים בהצלחה מלאה' " +
        "only when the user explicitly reports it.",
      "For dated_ratings include topic_id if known, topic, scale, value, and rated_at. For practices include name, " +
        "space, topic, essence, practice, perDay, duration, start, checkDate, notes, and status.",
      "For journal include one brief, date-keyed daily entry in the user's wording when available.",
    ].join("\n") }],
    turns: [{ role: "user", text: [
      `Current date: ${new Date(now).toISOString().slice(0, 10)}`,
      `Existing memory JSON: ${JSON.stringify(existing)}`,
      `Conversation (conversation id ${conversationId}):\n${context}`,
    ].join("\n\n") }],
    maxOutputTokens: 1600,
  });
  const patch = parseMemoryPatch(response.text, now, existing);
  if (Object.values(patch).some((entries) => entries !== undefined && entries.length > 0)) {
    await db.rpc("companion_merge_memory", { p_patch: patch });
  }
}

async function completeWithTransientRetry(provider: ModelProvider, request: ModelRequest, signal: AbortSignal,
  onText: (chunk: string) => void, onReset: () => void) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const dispatch = { ...request, turns: withTransientFocusReminder(request.turns) };
      if (provider.stream !== undefined) return await provider.stream(dispatch, onText, signal);
      const result = await provider.complete(dispatch);
      if (result.text !== "") onText(result.text);
      return result;
    } catch (error) {
      if (signal.aborted) throw error;
      if (error instanceof ModelProviderError && error.status !== null && error.status < 500) throw error;
      if (attempt === 1) throw error;
      onReset();
    }
  }
  throw new Error("Model retry loop completed unexpectedly");
}

function treatmentToolResult(index: KnowledgeIndex, call: { input: Record<string, unknown> }): string {
  const name = typeof call.input.name === "string" ? call.input.name : "";
  const match = index.getTreatment(name);
  if (match.kind === "match") return `הטיפול המאושר: ${match.name}\n\n${match.text}`;
  if (match.kind === "ambiguous") return `צריך לברר לאיזה טיפול הכוונה. אפשרויות: ${match.candidates.join(", ")}.`;
  return "לא נמצא טיפול בשם הזה בחומר המאושר של PIC. שאלי את המשתמשת/המשתמש מה שם הטיפול המבוקש.";
}

async function runModel(provider: ModelProvider, index: KnowledgeIndex, db: SupabaseRest,
  prompt: ReturnType<typeof buildPrompt>, signal: AbortSignal, onText: (chunk: string) => void,
  onReset: () => void): Promise<string> {
  const turns: ModelTurn[] = prompt.turns.slice();
  for (let round = 0; round <= TOOL_ROUNDS; round++) {
    const tools = round < TOOL_ROUNDS ? [GET_TREATMENT_TOOL, SEARCH_HISTORY_TOOL] : undefined;
    const result = await completeWithTransientRetry(provider,
      { tier: "main", system: prompt.system, turns, tools, maxOutputTokens: 2000 }, signal, onText, onReset);
    if (result.stop === "tool_use" && result.toolCalls.length > 0 && tools !== undefined) {
      onReset();
      turns.push({ role: "assistant_tool_calls", text: result.text, calls: result.toolCalls });
      const results = [];
      for (const call of result.toolCalls) {
        const output = call.name === GET_TREATMENT_TOOL.name ? treatmentToolResult(index, call) :
          call.name === SEARCH_HISTORY_TOOL.name ? await searchHistoryResult(db, call.input) : "כלי לא מוכר.";
        results.push({ callId: call.id, output });
      }
      turns.push({ role: "tool_results", results });
      continue;
    }
    const text = result.text.trim();
    if (text === "" || result.stop === "refused" || result.stop === "max_tokens") fail("upstream_error", 502);
    return text;
  }
  fail("upstream_error", 502);
}

async function searchHistoryResult(db: SupabaseRest, input: Record<string, unknown>): Promise<string> {
  const query = typeof input.query === "string" ? input.query.trim().slice(0, 500) : "";
  if (query === "") return "לא נמצאו קטעים מתאימים בשיחות הקודמות.";
  const rows = await db.rpc<HistoryExcerpt[]>("companion_search_history", { p_query: query, p_limit: 3 }) ?? [];
  const bounded = boundHistoryExcerpts(rows);
  return bounded || "לא נמצאו קטעים מתאימים בשיחות הקודמות.";
}

export async function handleCompanionRequest(request: Request, env: CompanionEnv,
  deps: CompanionDeps = {}): Promise<Response> {
  const now = deps.now ?? Date.now;
  try {
    if (request.method !== "POST") fail("bad_request", 405);
    const url = env.SUPABASE_URL ?? env.VITE_SUPABASE_URL;
    const anonKey = env.SUPABASE_ANON_KEY ?? env.VITE_SUPABASE_ANON_KEY;
    if (!url || !anonKey) fail("not_configured", 503);
    const tokenHeader = request.headers.get("authorization") ?? "";
    const tokenMatch = /^Bearer\s+(.+)$/i.exec(tokenHeader);
    const token = tokenMatch?.[1]?.trim() ?? "";
    if (token === "") fail("unauthenticated", 401);
    const db = createSupabaseRest({ url, anonKey, fetchImpl: deps.fetchImpl }, token);
    const person = await db.verifyPerson();
    if (person === null) fail("unauthenticated", 401);
    if (!allowed(env, person.email)) fail("not_allowed", 403);
    let raw: unknown;
    try { raw = await request.json(); } catch { fail("bad_request", 400); }
    const input = parseRequest(raw);
    if (input.action === "access") return json({ ok: true, action: "access" });

    if (input.action === "send") {
      const completed = await findCompletedExchange(db, input.requestId, input.message);
      if (completed !== null) return streamResponse(request, (emit) => {
        emit("complete", { ok: true, action: "send", conversationId: completed.conversationId,
          reply: completed.reply, assistantCount: completed.assistantCount });
        return Promise.resolve();
      });
    }

    if (!env.ANTHROPIC_API_KEY && deps.provider === undefined) fail("not_configured", 503);
    const provider = deps.provider ?? createAnthropicProvider({
      apiKey: env.ANTHROPIC_API_KEY ?? "",
      mainModel: env.COMPANION_MODEL ?? "claude-sonnet-5-5",
      quickModel: env.COMPANION_MODEL ?? "claude-sonnet-5-5",
      fetchImpl: deps.fetchImpl,
    });
    if (input.action === "refresh_memory") {
      await requireConversation(db, input.conversationId);
      const history = await readHistory(db, input.conversationId);
      await refreshStructuredMemory(provider, db, input.conversationId, history, now());
      return json({ ok: true, action: "refresh_memory" });
    }
    if (!env.SUPABASE_SERVICE_ROLE_KEY && deps.loadIndex === undefined) fail("not_configured", 503);
    let history: HistoryMessage[] = [];
    const conversationId = input.conversationId;
    if (conversationId !== null) {
      await requireConversation(db, conversationId);
      history = await readHistory(db, conversationId);
    }
    const knowledge = await (deps.loadIndex ?? (() => loadKnowledgeIndex({
      supabaseUrl: url,
      serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      bucket: env.COMPANION_KNOWLEDGE_BUCKET ?? "companion-knowledge",
      object: env.COMPANION_KNOWLEDGE_OBJECT ?? "knowledge.json",
      fetchImpl: deps.fetchImpl,
    })))();
    const memory = await readMemory(db);
    const sentAt = now();
    const prompt = buildPrompt({ index: knowledge,
      history: [...history, { role: "user", content: input.message, createdAt: sentAt }],
      memory, activeTreatmentName: input.activeTreatmentName ?? null, now: sentAt });
    const admitted = await db.rpc<boolean>("companion_claim_generation_attempt", {
      p_attempt_id: globalThis.crypto.randomUUID(),
      p_request_id: input.requestId,
      p_daily_limit: dailyLimit(env),
    });
    if (admitted !== true) fail("daily_limit", 429);
    return streamResponse(request, async (emit, signal) => {
      let provisional = "";
      const onText = (chunk: string) => { provisional += chunk; emit("delta", { text: chunk }); };
      const onReset = () => { provisional = ""; emit("reset", {}); };
      const reply = await runModel(provider, knowledge, db, prompt, signal, onText, onReset);
      if (signal.aborted) return;
      const repliedAt = Math.max(now(), sentAt + 1);
      const saved = await persistExchange(db, input, reply, sentAt, repliedAt);
      if (signal.aborted) return;
      if (saved.reply !== provisional) {
        emit("reset", {});
        if (saved.reply !== "") emit("delta", { text: saved.reply });
      }
      if (saved.assistantCount % 3 === 0) {
        try {
          await refreshStructuredMemory(provider, db, saved.conversationId,
            [...history, { role: "user", content: input.message, createdAt: sentAt },
              { role: "assistant", content: saved.reply, createdAt: repliedAt }], repliedAt);
        } catch (error) {
          console.warn("companion: memory refresh failed", error instanceof SupabaseRestError ? "database" : "memory");
        }
      }
      emit("complete", { ...saved });
    });
  } catch (error) {
    if (error instanceof CompanionFailure) return json({ ok: false, error: error.code }, error.status);
    if (error instanceof SupabaseRestError && error.status === 401) return json({ ok: false, error: "unauthenticated" }, 401);
    console.error("companion: request failed", error instanceof SupabaseRestError ? "database" : "upstream");
    return json({ ok: false, error: "upstream_error" }, 502);
  }
}
