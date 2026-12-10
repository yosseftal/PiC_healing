/** Plain shared request/response types. No server SDKs, provider details or secrets. */

export const COMPANION_GREETING = "שלום, כאן המלווה של PIC. איך אפשר לעזור לך?";
export const MAX_USER_MESSAGE_CHARS = 4000;

export type CompanionRole = "user" | "assistant";

export interface CompanionMessage {
  id: string;
  role: CompanionRole;
  content: string;
  created_at: string;
}

export interface CompanionConversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export type CompanionMemoryCollection = "decisions" | "preferences" | "dated_ratings" | "agreements" | "practices" | "journal";

export interface CompanionMemoryEntry {
  id: string;
  updated_at: string;
  source?: string;
  [key: string]: string | number | boolean | undefined;
}

export type CompanionMemoryData = Record<CompanionMemoryCollection, CompanionMemoryEntry[]>;

export interface CompanionMemoryRow {
  id: string;
  owner_id: string;
  memory_data: CompanionMemoryData;
  created_at: string;
  updated_at: string;
}

export type CompanionRequest =
  | { action: "access" }
  | { action: "refresh_memory"; conversationId: string }
  | { action: "send"; conversationId: string | null; requestId: string; message: string; activeTreatmentName?: string | null };

export type CompanionErrorCode =
  | "unauthenticated"
  | "not_allowed"
  | "bad_request"
  | "daily_limit"
  | "not_found"
  | "not_configured"
  | "upstream_error";

export type CompanionResponse =
  | { ok: true; action: "access" }
  | { ok: true; action: "refresh_memory" }
  | { ok: true; action: "send"; conversationId: string; reply: string; assistantCount: number }
  | { ok: false; error: CompanionErrorCode };

export interface CompanionSendComplete {
  ok: true;
  action: "send";
  conversationId: string;
  reply: string;
  assistantCount: number;
}
