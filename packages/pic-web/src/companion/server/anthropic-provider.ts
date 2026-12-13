/**
 * The ONLY file that knows the companion runs on Claude. It translates the neutral `ModelRequest` into
 * the Anthropic Messages API over plain `fetch` (no SDK dependency). SERVER ONLY: holds the API key.
 */
import {
  ModelProviderError,
  type ModelProvider,
  type ModelRequest,
  type ModelResult,
  type ModelTurn,
  type ToolCall,
} from "./model-provider.js";

export interface AnthropicConfig {
  apiKey: string;
  mainModel: string;
  quickModel: string;
  fetchImpl?: typeof fetch;
  endpoint?: string;
}

type Block =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; tool_use_id: string; content: string };

function toMessages(turns: ModelTurn[]): { role: "user" | "assistant"; content: Block[] }[] {
  const out: { role: "user" | "assistant"; content: Block[] }[] = [];
  const push = (role: "user" | "assistant", blocks: Block[]) => {
    const last = out[out.length - 1];
    // The API requires alternating roles; merge neighbours of the same role.
    if (last !== undefined && last.role === role) last.content.push(...blocks);
    else out.push({ role, content: blocks });
  };
  for (const turn of turns) {
    switch (turn.role) {
      case "user":
        push("user", [{ type: "text", text: turn.text }]);
        break;
      case "assistant":
        push("assistant", [{ type: "text", text: turn.text }]);
        break;
      case "assistant_tool_calls": {
        const blocks: Block[] = turn.text.trim() === "" ? [] : [{ type: "text", text: turn.text }];
        for (const call of turn.calls) blocks.push({ type: "tool_use", id: call.id, name: call.name, input: call.input });
        push("assistant", blocks);
        break;
      }
      case "tool_results":
        push("user", turn.results.map((r) => ({ type: "tool_result", tool_use_id: r.callId, content: r.output })));
        break;
    }
  }
  return out;
}

function mapStop(reason: unknown): ModelResult["stop"] {
  if (reason === "end_turn" || reason === "stop_sequence") return "end";
  if (reason === "tool_use") return "tool_use";
  if (reason === "max_tokens") return "max_tokens";
  if (reason === "refusal") return "refused";
  return "other";
}

export function createAnthropicProvider(config: AnthropicConfig): ModelProvider {
  const fetchImpl = config.fetchImpl ?? fetch;
  const endpoint = config.endpoint ?? "https://api.anthropic.com/v1/messages";
  return {
    async complete(request: ModelRequest): Promise<ModelResult> {
      const body: Record<string, unknown> = {
        model: request.tier === "quick" ? config.quickModel : config.mainModel,
        max_tokens: request.maxOutputTokens,
        system: request.system.map((part) => (part.cacheable
          ? { type: "text", text: part.text, cache_control: { type: "ephemeral" } }
          : { type: "text", text: part.text })),
        messages: toMessages(request.turns),
      };
      if (request.tools !== undefined && request.tools.length > 0) {
        body.tools = request.tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
      }
      let response: Response;
      try {
        response = await fetchImpl(endpoint, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": config.apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify(body),
        });
      } catch {
        throw new ModelProviderError("Model request could not be sent", null);
      }
      if (!response.ok) {
        // Never echo the provider body to the browser: it can contain request details.
        throw new ModelProviderError(`Model request failed (${response.status})`, response.status);
      }
      const data = await response.json() as { content?: unknown; stop_reason?: unknown };
      const content = Array.isArray(data.content) ? data.content as Record<string, unknown>[] : [];
      let text = "";
      const toolCalls: ToolCall[] = [];
      for (const block of content) {
        if (block.type === "text" && typeof block.text === "string") text += block.text;
        if (block.type === "tool_use" && typeof block.id === "string" && typeof block.name === "string") {
          const input = typeof block.input === "object" && block.input !== null
            ? block.input as Record<string, unknown> : {};
          toolCalls.push({ id: block.id, name: block.name, input });
        }
      }
      return { text, toolCalls, stop: mapStop(data.stop_reason) };
    },
    async stream(request: ModelRequest, onText: (chunk: string) => void, signal?: AbortSignal): Promise<ModelResult> {
      const body: Record<string, unknown> = {
        model: request.tier === "quick" ? config.quickModel : config.mainModel,
        max_tokens: request.maxOutputTokens,
        stream: true,
        system: request.system.map((part) => (part.cacheable
          ? { type: "text", text: part.text, cache_control: { type: "ephemeral" } }
          : { type: "text", text: part.text })),
        messages: toMessages(request.turns),
      };
      if (request.tools !== undefined && request.tools.length > 0) {
        body.tools = request.tools.map((tool) => ({
          name: tool.name, description: tool.description, input_schema: tool.inputSchema,
        }));
      }

      let response: Response;
      try {
        response = await fetchImpl(endpoint, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            accept: "text/event-stream",
            "x-api-key": config.apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify(body),
          signal,
        });
      } catch {
        throw new ModelProviderError("Model stream could not be opened", null);
      }
      if (!response.ok) throw new ModelProviderError(`Model request failed (${response.status})`, response.status);
      if (response.body === null) throw new ModelProviderError("Model stream body was missing", null);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const toolInputs = new Map<number, { id: string; name: string; input: Record<string, unknown>; json: string }>();
      let buffer = "";
      let text = "";
      let stopReason: unknown = "other";
      let completed = false;

      const consumeFrame = (frame: string) => {
        let event = "";
        const data: string[] = [];
        for (const line of frame.split("\n")) {
          if (line.startsWith("event:")) event = line.slice(6).trim();
          else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
        }
        const raw = data.join("\n");
        if (raw === "" || raw === "[DONE]") return;
        let parsed: Record<string, unknown>;
        try { parsed = JSON.parse(raw) as Record<string, unknown>; }
        catch { throw new ModelProviderError("Model stream contained invalid event data", null); }
        if (event === "error" || parsed.type === "error") {
          throw new ModelProviderError("Model stream reported an error", null);
        }
        if (event === "content_block_start" && typeof parsed.index === "number" &&
          typeof parsed.content_block === "object" && parsed.content_block !== null) {
          const block = parsed.content_block as Record<string, unknown>;
          if (block.type === "tool_use" && typeof block.id === "string" && typeof block.name === "string") {
            const input = typeof block.input === "object" && block.input !== null
              ? block.input as Record<string, unknown> : {};
            toolInputs.set(parsed.index, { id: block.id, name: block.name, input, json: "" });
          }
        }
        if (event === "content_block_delta" && typeof parsed.index === "number" &&
          typeof parsed.delta === "object" && parsed.delta !== null) {
          const delta = parsed.delta as Record<string, unknown>;
          if (delta.type === "text_delta" && typeof delta.text === "string") {
            text += delta.text;
            onText(delta.text);
          } else if (delta.type === "input_json_delta" && typeof delta.partial_json === "string") {
            const tool = toolInputs.get(parsed.index);
            if (tool !== undefined) tool.json += delta.partial_json;
          }
        }
        if (event === "message_delta" && typeof parsed.delta === "object" && parsed.delta !== null) {
          stopReason = (parsed.delta as Record<string, unknown>).stop_reason;
        }
        if (event === "message_stop") completed = true;
      };

      try {
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += decoder.decode(chunk.value, { stream: true });
          buffer = buffer.replace(/\r\n/g, "\n");
          let boundary = buffer.indexOf("\n\n");
          while (boundary >= 0) {
            consumeFrame(buffer.slice(0, boundary));
            buffer = buffer.slice(boundary + 2);
            boundary = buffer.indexOf("\n\n");
          }
        }
        buffer += decoder.decode();
        if (buffer.trim() !== "") consumeFrame(buffer);
      } catch (error) {
        if (signal?.aborted) throw error;
        if (error instanceof ModelProviderError) throw error;
        throw new ModelProviderError("Model stream ended unexpectedly", null);
      } finally {
        reader.releaseLock();
      }
      if (!completed) throw new ModelProviderError("Model stream ended before completion", null);

      const toolCalls: ToolCall[] = [];
      for (const [, tool] of [...toolInputs.entries()].sort(([left], [right]) => left - right)) {
        let input = tool.input;
        if (tool.json !== "") {
          try { input = JSON.parse(tool.json) as Record<string, unknown>; }
          catch { throw new ModelProviderError("Model stream contained invalid tool input", null); }
        }
        toolCalls.push({ id: tool.id, name: tool.name, input });
      }
      return { text, toolCalls, stop: mapStop(stopReason) };
    },
  };
}
