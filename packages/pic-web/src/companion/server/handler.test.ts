import { describe, expect, it, vi } from "vitest";
import { handleCompanionRequest } from "./handler";
import { KnowledgeIndex, parseKnowledgeBundle } from "./knowledge";
import type { ModelProvider, ModelResult } from "./model-provider";
import type { CompanionSendComplete } from "../protocol";

const personId = "11111111-1111-4111-8111-111111111111";
const conversationId = "22222222-2222-4222-8222-222222222222";
let requestSequence = 1;
const requestId = () => `33333333-3333-4333-8333-${String(requestSequence++).padStart(12, "0")}`;
async function readSseComplete(response: Response): Promise<CompanionSendComplete> {
  const frames = (await response.text()).split("\n\n").filter(Boolean);
  const frame = frames.find((entry) => entry.startsWith("event: complete\n"));
  if (frame === undefined) throw new Error("SSE complete event missing");
  return JSON.parse(frame.split("\n").find((line) => line.startsWith("data:"))!.slice(5)) as CompanionSendComplete;
}
const index = new KnowledgeIndex(parseKnowledgeBundle({ v: "test", instructions: "approved",
  always: [], treatments: [], chunks: [] }));

function setup(seedConversation = false, allowGenerationAttempt = true) {
  const seenAuthorization: string[] = [];
  const persistedMessageBatches: Record<string, unknown>[][] = [];
  const exchangeRows: Record<string, unknown>[] = [];
  if (seedConversation) persistedMessageBatches.push([
    { conversation_id: conversationId, role: "user", content: "אני מעדיפ/ה לעבוד לאט.", created_at: "2026-12-01T00:00:00Z" },
    { conversation_id: conversationId, role: "assistant", content: "נמשיך בקצב שלך.", created_at: "2026-12-01T00:00:01Z" },
  ]);
  const rpcCalls: { name: string; body: Record<string, unknown>; authorization: string }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    const authorization = new Headers(init?.headers).get("authorization") ?? "";
    seenAuthorization.push(authorization);
    if (url.endsWith("/auth/v1/user")) return Response.json({ id: personId, email: "pilot@example.com",
      email_confirmed_at: "2026-01-01T00:00:00Z" });
    if (url.includes("companion_messages?") && init?.method === "HEAD") {
      const all = persistedMessageBatches.flat();
      const assistantCount = all.filter((row) => row.conversation_id === conversationId && row.role === "assistant").length;
      const userCount = all.filter((row) => row.role === "user").length;
      const total = url.includes("role=eq.assistant") ? assistantCount : userCount;
      return new Response(null, { status: 200, headers: { "content-range": total ? `0-${total - 1}/${total}` : "*/0" } });
    }
    if (url.includes("/rest/v1/companion_messages?") && init?.method !== "HEAD") {
      const rows = persistedMessageBatches.flat().filter((row) => row.conversation_id === conversationId)
        .sort((left, right) => String(right.created_at).localeCompare(String(left.created_at)));
      return Response.json(rows);
    }
    if (url.includes("/rest/v1/companion_exchange_requests?")) {
      const requestedId = new URL(url).searchParams.get("request_id")?.replace("eq.", "");
      return Response.json(exchangeRows.filter((row) => row.request_id === requestedId));
    }
    if (url.endsWith("/rest/v1/companion_conversations") && init?.method === "POST") {
      return Response.json([{ id: conversationId }]);
    }
    if (url.endsWith("/rest/v1/companion_messages") && init?.method === "POST") {
      persistedMessageBatches.push(JSON.parse(String(init.body)) as Record<string, unknown>[]);
      return Response.json([]);
    }
    if (url.includes("/rest/v1/companion_conversations?")) return Response.json([{ id: conversationId }]);
    if (url.includes("/rest/v1/companion_memory?")) return Response.json([]);
    if (url.includes("/rest/v1/rpc/")) {
      const name = url.split("/rest/v1/rpc/")[1] ?? "";
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      rpcCalls.push({ name, body, authorization });
      if (name === "companion_claim_generation_attempt") return Response.json(allowGenerationAttempt);
      if (name === "companion_persist_exchange") {
        const savedConversationId = typeof body.p_conversation_id === "string" ? body.p_conversation_id : conversationId;
        const id = String(body.p_request_id);
        const batch = [
          { id: `user-${id}`, conversation_id: savedConversationId, role: "user", content: body.p_user_content,
            created_at: body.p_sent_at },
          { id: `assistant-${id}`, conversation_id: savedConversationId, role: "assistant", content: body.p_assistant_content,
            created_at: body.p_replied_at },
        ];
        persistedMessageBatches.push(batch);
        exchangeRows.push({ request_id: id, conversation_id: savedConversationId,
          user_message_id: `user-${id}`, assistant_message_id: `assistant-${id}` });
        const assistantCount = persistedMessageBatches.flat().filter((row) => row.conversation_id === savedConversationId &&
          row.role === "assistant").length;
        return Response.json({ conversation_id: savedConversationId, reply: body.p_assistant_content,
          assistant_count: assistantCount, replayed: false });
      }
      if (name === "companion_search_history") return Response.json([
        { conversation_id: conversationId, title: "שיחה קודמת", role: "user", excerpt: "זיכרון רלוונטי ".repeat(100), created_at: "2026-12-01T00:00:00Z" },
        { conversation_id: conversationId, title: "שיחה ישנה", role: "assistant", excerpt: "הקשר רלוונטי ".repeat(100), created_at: "2026-11-30T00:00:00Z" },
        { conversation_id: conversationId, title: "שיחה נוספת", role: "user", excerpt: "מידע שימושי ".repeat(100), created_at: "2026-11-29T00:00:00Z" },
      ]);
      return Response.json({});
    }
    return new Response(null, { status: 204 });
  };
  const provider: ModelProvider = {
    complete: vi.fn(async () => ({ text: "נבדוק את זה יחד.", toolCalls: [], stop: "end" as const })),
  };
  return { fetchImpl, provider, seenAuthorization, persistedMessageBatches, rpcCalls, exchangeRows };
}

describe("Companion server boundary", () => {
  it("rejects missing and unconfirmed identities before any Companion data or model work", async () => {
    const deps = setup();
    const missing = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "access" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon" }, deps);
    expect(missing.status).toBe(401);
    expect(await missing.json()).toMatchObject({ ok: false, error: "unauthenticated" });
    expect(deps.seenAuthorization).toHaveLength(0);

    const unconfirmedFetch: typeof fetch = async () => Response.json({ id: personId, email: "pilot@example.com",
      email_confirmed_at: null });
    const unconfirmedDeps = { ...setup(), fetchImpl: unconfirmedFetch };
    const unconfirmed = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer unconfirmed-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "access" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, unconfirmedDeps);
    expect(unconfirmed.status).toBe(401);
    expect(await unconfirmed.json()).toMatchObject({ ok: false, error: "unauthenticated" });
    expect(unconfirmedDeps.provider.complete).not.toHaveBeenCalled();
  });

  it("requires an allowlisted confirmed account and scopes writes to that caller JWT", async () => {
    const deps = setup();
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message: "בואי נבדוק את הנושא" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });
    expect(response.status).toBe(200);
    expect(await readSseComplete(response)).toMatchObject({ ok: true, action: "send", conversationId, reply: "נבדוק את זה יחד." });
    expect(deps.provider.complete).toHaveBeenCalledOnce();
    expect(deps.seenAuthorization.every((header) => header === "Bearer caller-jwt")).toBe(true);
  });

  it("replays a completed request by stable id without creating a second exchange", async () => {
    const deps = setup();
    const id = requestId();
    const send = () => handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: id, conversationId: null, message: "נמשיך מכאן" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });
    const first = await readSseComplete(await send());
    const retry = await readSseComplete(await send());

    expect(retry).toEqual(first);
    expect(deps.provider.complete).toHaveBeenCalledOnce();
    expect(deps.rpcCalls.filter((call) => call.name === "companion_claim_generation_attempt")).toHaveLength(1);
    expect(deps.rpcCalls.filter((call) => call.name === "companion_persist_exchange")).toHaveLength(1);
    expect(deps.persistedMessageBatches.flat()).toHaveLength(2);
  });

  it("cancels the model stream without persisting a partial exchange", async () => {
    const deps = setup();
    let markStarted!: () => void;
    let markAborted!: () => void;
    const started = new Promise<void>((resolve) => { markStarted = resolve; });
    const aborted = new Promise<void>((resolve) => { markAborted = resolve; });
    deps.provider.stream = vi.fn(async (_request, onText, signal) => {
      markStarted();
      onText("חלקי בלבד");
      return new Promise<ModelResult>((_resolve, reject) => signal?.addEventListener("abort", () => {
        markAborted(); reject(new Error("cancelled"));
      }, { once: true }));
    });
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message: "נעצור כאן" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });
    const reader = response.body!.getReader();
    await started;
    const partialFrame = await reader.read();
    expect(new TextDecoder().decode(partialFrame.value)).toContain('event: delta\ndata: {"text":"חלקי בלבד"}');
    await reader.cancel();
    await aborted;

    expect(deps.rpcCalls.some((call) => call.name === "companion_persist_exchange")).toBe(false);
    expect(deps.persistedMessageBatches).toHaveLength(0);
  });

  it("returns a category-only stream error when atomic persistence fails", async () => {
    const deps = setup();
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchImpl: typeof fetch = async (input, init) => String(input).includes("/rpc/companion_persist_exchange")
      ? new Response(null, { status: 500 }) : deps.fetchImpl(input, init);
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null,
        message: "תוכן אישי שלא יוצג בשגיאה" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, fetchImpl, loadIndex: async () => index });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('event: error\ndata: {"ok":false,"error":"upstream_error"}');
    expect(body).not.toContain("תוכן אישי שלא יוצג בשגיאה");
    expect(errorLog).toHaveBeenCalledWith("companion: stream failed", "database");
    expect(deps.persistedMessageBatches).toHaveLength(0);
    errorLog.mockRestore();
  });

  it("denies accounts outside the closed pilot allowlist before any provider call", async () => {
    const deps = setup();
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "access" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon" }, deps);
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ ok: false, error: "not_allowed" });
    expect(deps.provider.complete).not.toHaveBeenCalled();
  });

  it("honors an atomic daily-generation denial before provider dispatch", async () => {
    const deps = setup(false, false);
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message: "עוד שאלה" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com", COMPANION_DAILY_MESSAGE_LIMIT: "7" },
    { ...deps, loadIndex: async () => index });

    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ ok: false, error: "daily_limit" });
    expect(deps.provider.complete).not.toHaveBeenCalled();
    const claim = deps.rpcCalls.find((call) => call.name === "companion_claim_generation_attempt");
    expect(claim?.authorization).toBe("Bearer caller-jwt");
    expect(claim?.body).toMatchObject({ p_attempt_id: expect.stringMatching(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i),
      p_request_id: expect.any(String), p_daily_limit: 7 });
  });

  it("searches at most three bounded excerpts through the caller JWT", async () => {
    const deps = setup();
    const complete = vi.spyOn(deps.provider, "complete")
      .mockResolvedValueOnce({ text: "", toolCalls: [{ id: "search-1", name: "search_history",
        input: { query: "זיכרון רלוונטי" } }], stop: "tool_use" })
      .mockResolvedValueOnce({ text: "מצאתי את ההקשר המתאים.", toolCalls: [], stop: "end" });
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message: "מה סיפרתי בעבר?" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });

    expect(response.status).toBe(200);
    await readSseComplete(response);
    expect(deps.rpcCalls.find((call) => call.name === "companion_search_history")).toMatchObject({
      name: "companion_search_history", authorization: "Bearer caller-jwt",
      body: { p_query: "זיכרון רלוונטי", p_limit: 3 } });
    const toolResults = complete.mock.calls[1]?.[0].turns.find((turn) => turn.role === "tool_results");
    expect(toolResults?.role === "tool_results" ? toolResults.results[0]?.output.split("\n") : []).toHaveLength(3);
    expect(toolResults?.role === "tool_results" ? Math.ceil(Array.from(toolResults.results[0]?.output ?? "").length * 0.9) : 501)
      .toBeLessThanOrEqual(500);
  });

  it("merges a structured memory patch on the third completed reply", async () => {
    const deps = setup();
    const complete = vi.spyOn(deps.provider, "complete").mockImplementation(async (request) => request.tier === "quick"
      ? { text: JSON.stringify({ agreements: [{ text: "לשאול לפני הצעת תרגול" }] }), toolCalls: [], stop: "end" }
      : { text: "נמשיך בקצב שלך.", toolCalls: [], stop: "end" });
    const send = (conversation: string | null, message: string) => handleCompanionRequest(
      new Request("https://pic.example/api/companion", {
        method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: conversation, message }),
      }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
        COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });
    const first = await readSseComplete(await send(null, "שלום"));
    const id = first.action === "send" ? first.conversationId : null;
    await readSseComplete(await send(id, "אני מעדיפ/ה שאלה אחת."));
    await readSseComplete(await send(id, "נמשיך מחר."));

    const merge = deps.rpcCalls.find((call) => call.name === "companion_merge_memory");
    expect(merge?.authorization).toBe("Bearer caller-jwt");
    expect(merge?.body.p_patch).toMatchObject({ agreements: [
      { text: "לשאול לפני הצעת תרגול", source: "conversation", updated_at: expect.any(String) },
    ] });
    expect(complete.mock.calls.filter(([request]) => request.tier === "quick")).toHaveLength(1);
  });

  it("refreshes memory on conversation switch using the caller JWT", async () => {
    const deps = setup(true);
    vi.spyOn(deps.provider, "complete").mockResolvedValue({
      text: JSON.stringify({ preferences: [{ text: "בקצב איטי" }] }), toolCalls: [], stop: "end",
    });
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "refresh_memory", conversationId }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, action: "refresh_memory" });
    expect(deps.rpcCalls[0]).toMatchObject({ name: "companion_merge_memory", authorization: "Bearer caller-jwt" });
    expect(deps.provider.complete).toHaveBeenCalledOnce();
  });

  it("reuses existing structured-memory IDs during a refresh", async () => {
    const deps = setup(true);
    const existingMemory = { decisions: [], preferences: [{ id: "preference-stable-id", text: "בקצב איטי",
      updated_at: "2026-12-01T00:00:00.000Z", source: "conversation" }], dated_ratings: [], agreements: [],
      practices: [], journal: [] };
    const fetchImpl: typeof fetch = async (input, init) => String(input).includes("/rest/v1/companion_memory?")
      ? Response.json([{ memory_data: existingMemory }]) : deps.fetchImpl(input, init);
    vi.spyOn(deps.provider, "complete").mockResolvedValue({
      text: JSON.stringify({ preferences: [{ text: "בקצב איטי" }] }), toolCalls: [], stop: "end",
    });
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "refresh_memory", conversationId }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, fetchImpl });

    expect(response.status).toBe(200);
    const merge = deps.rpcCalls.find((call) => call.name === "companion_merge_memory");
    expect(merge?.body.p_patch).toMatchObject({ preferences: [
      { id: "preference-stable-id", text: "בקצב איטי" },
    ] });
  });

  it("keeps the focused reminder transient and re-injects it after a provider network failure", async () => {
    const deps = setup();
    const message = "תיקון: הבדיקה יצאה לא, ואני בוחר/ת לעצור.";
    const complete = vi.spyOn(deps.provider, "complete")
      .mockRejectedValueOnce(new Error("temporary transport failure"))
      .mockResolvedValueOnce({ text: "", toolCalls: [
        { id: "tool-1", name: "get_treatment", input: { name: "missing approved treatment" } },
      ], stop: "tool_use" })
      .mockResolvedValueOnce({ text: "קיבלתי את התיקון. אפשר לעצור או לדלג לפי בחירתך.",
        toolCalls: [], stop: "end" });
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });

    expect(response.status).toBe(200);
    const result = await readSseComplete(response);
    const requests = complete.mock.calls.map(([request]) => request);
    expect(requests).toHaveLength(3);
    for (const request of requests) {
      const userTurn = [...request.turns].reverse().find((turn) => turn.role === "user");
      expect(userTurn?.role).toBe("user");
      if (userTurn?.role === "user") {
        expect(userTurn.text).toContain(message);
        expect(userTurn.text).not.toBe(message);
        expect(userTurn.text).toContain("נוכחות לפני תהליך");
        expect(userTurn.text).toContain("הדהדי את הרגש");
      }
    }
    const stored = deps.persistedMessageBatches.flat();
    expect(stored).toContainEqual(expect.objectContaining({ role: "user", content: message }));
    expect(JSON.stringify(stored)).not.toMatch(/צעד אחד|one step|שאלה אחת|one question/);
    expect(result).toMatchObject({ reply: "קיבלתי את התיקון. אפשר לעצור או לדלג לפי בחירתך." });
    expect(JSON.stringify(result)).not.toMatch(/צעד אחד|one step|שאלה אחת|one question/);
    expect(errorLog).not.toHaveBeenCalled();
    errorLog.mockRestore();
  });

  it("carries a reported negative result and correction forward while keeping stop/skip optional", async () => {
    const deps = setup();
    const replies = [
      "אפשר לבדוק את השאלה המאושרת צעד אחר צעד. האם נוח לך להתחיל במבחן השרירים?",
      "תודה, קיבלתי את התשובה שלך. אפשר להמשיך או לעצור לפי בחירתך.",
      "קיבלתי את התיקון. אפשר לדלג או לסיים כאן, לפי בחירתך.",
      "קיבלתי. נעצור כאן; אפשר לחזור לשיחה הזאת מתי שתרצה/י.",
    ];
    const complete = vi.spyOn(deps.provider, "complete").mockImplementation(async (request) => ({
      text: request.tier === "quick" ? JSON.stringify({}) : replies.shift() ?? "אפשר לעצור כאן.",
      toolCalls: [], stop: "end" as const,
    }));
    const send = (conversation: string | null, message: string) => handleCompanionRequest(
      new Request("https://pic.example/api/companion", {
        method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
        body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: conversation, message }),
      }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
        COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });

    const start = await send(null, "אני רוצה לבדוק את הטיפול לפי PIC.");
    const first = await readSseComplete(start);
    expect(first).toMatchObject({ ok: true, action: "send", conversationId });
    const negative = await send(conversationId, "תוצאת המבחן היא לא.");
    expect(await readSseComplete(negative)).toMatchObject({ reply: "תודה, קיבלתי את התשובה שלך. אפשר להמשיך או לעצור לפי בחירתך." });
    const corrected = await send(conversationId, "תיקון: התוצאה היא כן; אני רוצה לדלג עכשיו.");
    expect(await readSseComplete(corrected)).toMatchObject({ reply: "קיבלתי את התיקון. אפשר לדלג או לסיים כאן, לפי בחירתך." });
    const stopped = await send(conversationId, "אני בוחר/ת לעצור כאן.");
    expect(await readSseComplete(stopped)).toMatchObject({ reply: "קיבלתי. נעצור כאן; אפשר לחזור לשיחה הזאת מתי שתרצה/י." });

    const userRows = deps.persistedMessageBatches.flat().filter((row) => row.role === "user");
    expect(userRows.map((row) => row.content)).toEqual([
      "אני רוצה לבדוק את הטיפול לפי PIC.",
      "תוצאת המבחן היא לא.",
      "תיקון: התוצאה היא כן; אני רוצה לדלג עכשיו.",
      "אני בוחר/ת לעצור כאן.",
    ]);
    const secondRequestTurns = complete.mock.calls[1]?.[0].turns ?? [];
    expect(secondRequestTurns.some((turn) => turn.role === "assistant" && turn.text.includes("האם נוח לך"))).toBe(true);
    expect(complete.mock.calls[0]?.[0].turns.some((turn) => turn.role === "user" &&
      turn.text.includes("נוכחות לפני תהליך"))).toBe(true);
    expect(complete.mock.calls[1]?.[0].turns.some((turn) => turn.role === "user" &&
      turn.text.includes("רק הצעד הנוכחי ושאלה אחת"))).toBe(true);
  });

  it("keeps the transient reminder out of logs and error responses after retry exhaustion", async () => {
    const deps = setup();
    const complete = vi.spyOn(deps.provider, "complete").mockRejectedValue(new Error("provider unavailable"));
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await handleCompanionRequest(new Request("https://pic.example/api/companion", {
      method: "POST", headers: { authorization: "Bearer caller-jwt", "content-type": "application/json" },
      body: JSON.stringify({ action: "send", requestId: requestId(), conversationId: null, message: "בואי נבדוק אפשרות" }),
    }), { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "anon",
      COMPANION_ALLOWED_EMAILS: "pilot@example.com" }, { ...deps, loadIndex: async () => index });

    expect(response.status).toBe(200);
    const streamBody = await response.text();
    expect(complete).toHaveBeenCalledTimes(2);
    expect(errorLog).toHaveBeenCalledWith("companion: stream failed", "upstream");
    expect(JSON.stringify(errorLog.mock.calls)).not.toMatch(/הערת מערכת, לא מהאדם|נוכחות לפני תהליך|Atomic Focus/);
    expect(streamBody).not.toMatch(/הערת מערכת, לא מהאדם|נוכחות לפני תהליך|Atomic Focus/);
    expect(deps.persistedMessageBatches).toHaveLength(0);
    errorLog.mockRestore();
  });
});
