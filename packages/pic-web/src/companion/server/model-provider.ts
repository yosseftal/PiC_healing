/**
 * Provider-neutral model boundary. The companion core speaks only these types; exactly one adapter
 * (`anthropic-provider.ts` today) knows which AI company answers. Switching providers means writing a
 * new adapter with this interface and changing `createModelProvider` — nothing else.
 *
 * SERVER ONLY. Never import this folder from browser code.
 */

export interface SystemPart {
  text: string;
  /** Stable text that repeats on every call (instructions, fixed knowledge): providers may cache it. */
  cacheable: boolean;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export type ModelTurn =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string }
  | { role: "assistant_tool_calls"; text: string; calls: ToolCall[] }
  | { role: "tool_results"; results: { callId: string; output: string }[] };

export interface ModelRequest {
  tier: "main" | "quick";
  system: SystemPart[];
  turns: ModelTurn[];
  tools?: ToolDefinition[];
  maxOutputTokens: number;
}

export interface ModelResult {
  text: string;
  toolCalls: ToolCall[];
  /** "tool_use" when the model wants tool results before it can finish. */
  stop: "end" | "tool_use" | "max_tokens" | "refused" | "other";
}

export interface ModelProvider {
  complete(request: ModelRequest): Promise<ModelResult>;
  stream?(request: ModelRequest, onText: (chunk: string) => void, signal?: AbortSignal): Promise<ModelResult>;
}

export class ModelProviderError extends Error {
  constructor(message: string, readonly status: number | null) {
    super(message);
    this.name = "ModelProviderError";
  }
}
