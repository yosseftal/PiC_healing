import type { SupabaseClient } from "@supabase/supabase-js";
import type { CompanionConversation, CompanionMemoryCollection, CompanionMemoryData, CompanionMemoryEntry,
  CompanionMessage, CompanionResponse, CompanionSendComplete } from "./protocol";

export class CompanionClientError extends Error {
  constructor(readonly code: string, message: string) { super(message); }
}

async function authHeaders(client: SupabaseClient): Promise<Record<string, string>> {
  const { data, error } = await client.auth.getSession();
  const token = data.session?.access_token;
  if (error || !token) throw new CompanionClientError("unauthenticated", "יש להתחבר לחשבון PIC כדי לפתוח את המלווה.");
  return { authorization: `Bearer ${token}`, "content-type": "application/json" };
}

async function callApi(client: SupabaseClient, body: unknown, signal?: AbortSignal): Promise<CompanionResponse> {
  const response = await fetch("/api/companion", { method: "POST", headers: await authHeaders(client),
    body: JSON.stringify(body), signal });
  let result: unknown;
  try { result = await response.json(); }
  catch { throw new CompanionClientError("upstream_error", "לא התקבלה תשובה. ההודעה נשמרה בטיוטה."); }
  if (typeof result !== "object" || result === null || !("ok" in result)) {
    throw new CompanionClientError("upstream_error", "לא התקבלה תשובה. ההודעה נשמרה בטיוטה.");
  }
  return result as CompanionResponse;
}

export interface CompanionStreamHandlers {
  onDelta?: (text: string) => void;
  onReset?: () => void;
}

async function streamApi(client: SupabaseClient, body: unknown, handlers: CompanionStreamHandlers,
  signal?: AbortSignal): Promise<CompanionSendComplete> {
  const response = await fetch("/api/companion", { method: "POST", headers: await authHeaders(client),
    body: JSON.stringify(body), signal });
  if (!response.ok) {
    let result: unknown;
    try { result = await response.json(); } catch { /* Use the safe fallback below. */ }
    const code = typeof result === "object" && result !== null && "error" in result &&
      typeof result.error === "string" ? result.error : "upstream_error";
    throw new CompanionClientError(code, messageFor(code));
  }
  if (!response.headers.get("content-type")?.includes("text/event-stream") || response.body === null) {
    throw new CompanionClientError("upstream_error", "לא התקבלה תשובת זרם. הטקסט נשאר בטיוטה.");
  }
  const reader = response.body.getReader();
  const cancelReader = () => { void reader.cancel(signal?.reason).catch(() => undefined); };
  signal?.addEventListener("abort", cancelReader, { once: true });
  if (signal?.aborted) cancelReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completion: CompanionSendComplete | null = null;
  const dispatch = (frame: string) => {
    if (signal?.aborted) return;
    let event = "message";
    const data: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (data.length === 0) return;
    let value: unknown;
    try { value = JSON.parse(data.join("\n")); }
    catch { throw new CompanionClientError("upstream_error", "התקבלה תשובת זרם לא תקינה. הטיוטה נשמרה."); }
    if (typeof value !== "object" || value === null) return;
    const payload = value as Record<string, unknown>;
    if (event === "delta" && typeof payload.text === "string") handlers.onDelta?.(payload.text);
    else if (event === "reset") handlers.onReset?.();
    else if (event === "error") throw new CompanionClientError(
      typeof payload.error === "string" ? payload.error : "upstream_error",
      messageFor(typeof payload.error === "string" ? payload.error : "upstream_error"));
    else if (event === "complete" && payload.ok === true && payload.action === "send" &&
      typeof payload.conversationId === "string" && typeof payload.reply === "string" &&
      typeof payload.assistantCount === "number") completion = payload as unknown as CompanionSendComplete;
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");
      let boundary = buffer.indexOf("\n\n");
      while (boundary >= 0) {
        dispatch(buffer.slice(0, boundary));
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf("\n\n");
      }
      if (done) break;
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    if (error instanceof CompanionClientError) throw error;
    throw new CompanionClientError("upstream_error", messageFor("upstream_error"));
  } finally {
    signal?.removeEventListener("abort", cancelReader);
  }
  if (signal?.aborted) throw new CompanionClientError("unauthenticated", messageFor("unauthenticated"));
  if (completion === null) throw new CompanionClientError("upstream_error", messageFor("upstream_error"));
  return completion;
}

export function createCompanionClient(client: SupabaseClient) {
  return {
    async checkAccess(signal?: AbortSignal): Promise<void> {
      const result = await callApi(client, { action: "access" }, signal);
      if (!result.ok) throw new CompanionClientError(result.error, "הגישה למלווה אינה זמינה לחשבון הזה.");
    },
    async listConversations(signal?: AbortSignal): Promise<CompanionConversation[]> {
      const query = client.from("companion_conversations")
        .select("id,title,created_at,updated_at").order("updated_at", { ascending: false }).limit(100);
      const { data, error } = await (signal ? query.abortSignal(signal) : query);
      if (error) throw new CompanionClientError("database", "לא ניתן לטעון את השיחות כרגע.");
      return (data ?? []) as CompanionConversation[];
    },
    async listMessages(conversationId: string, signal?: AbortSignal): Promise<CompanionMessage[]> {
      const query = client.from("companion_messages")
        .select("id,role,content,created_at").eq("conversation_id", conversationId)
        .order("created_at", { ascending: true }).limit(500);
      const { data, error } = await (signal ? query.abortSignal(signal) : query);
      if (error) throw new CompanionClientError("database", "לא ניתן לטעון את השיחה כרגע.");
      return (data ?? []) as CompanionMessage[];
    },
    async getMemory(signal?: AbortSignal): Promise<CompanionMemoryData | null> {
      const query = client.from("companion_memory").select("memory_data");
      const { data, error } = await (signal ? query.abortSignal(signal) : query).maybeSingle();
      if (error) throw new CompanionClientError("database", "לא ניתן לטעון את הזיכרון כרגע.");
      return data?.memory_data as CompanionMemoryData | undefined ?? null;
    },
    async mergeMemoryEntry(collection: CompanionMemoryCollection, entry: CompanionMemoryEntry,
      signal?: AbortSignal): Promise<void> {
      const query = client.rpc("companion_merge_memory", { p_patch: { [collection]: [entry] } });
      const { error } = await (signal ? query.abortSignal(signal) : query);
      if (error) throw new CompanionClientError("database", "לא ניתן לשמור את השינוי בזיכרון.");
    },
    async deleteMemoryEntry(collection: CompanionMemoryCollection, entryId: string, signal?: AbortSignal): Promise<void> {
      const query = client.rpc("companion_delete_memory_entry", {
        p_collection: collection, p_entry_id: entryId,
      });
      const { error } = await (signal ? query.abortSignal(signal) : query);
      if (error) throw new CompanionClientError("database", "לא ניתן למחוק את הרשומה כרגע.");
    },
    async clearMemory(signal?: AbortSignal): Promise<void> {
      const query = client.rpc("companion_clear_memory");
      const { error } = await (signal ? query.abortSignal(signal) : query);
      if (error) throw new CompanionClientError("database", "לא ניתן למחוק את הזיכרון כרגע.");
    },
    async refreshMemory(conversationId: string, signal?: AbortSignal): Promise<void> {
      const result = await callApi(client, { action: "refresh_memory", conversationId }, signal);
      if (!result.ok) throw new CompanionClientError(result.error, "לא ניתן לעדכן את הזיכרון כרגע.");
    },
    async send(conversationId: string | null, message: string, activeTreatmentName: string | null,
      requestId: string, handlers: CompanionStreamHandlers = {}, signal?: AbortSignal) {
      return streamApi(client, { action: "send", conversationId, message, activeTreatmentName, requestId }, handlers,
        signal);
    },
  };
}

function messageFor(code: string): string {
  switch (code) {
    case "unauthenticated": return "החיבור לחשבון הסתיים. התחברו מחדש ונסו שוב.";
    case "not_allowed": return "המלווה זמין כרגע רק למשתמשות ולמשתמשים שקיבלו גישה.";
    case "daily_limit": return "הגעת למכסת ההודעות היומית. אפשר להמשיך מחר.";
    case "not_configured": return "המלווה עדיין אינו מוגדר בסביבה הזאת.";
    default: return "השליחה לא הצליחה. הטקסט נשאר בטיוטה ואפשר לנסות שוב.";
  }
}
