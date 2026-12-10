import { describe, expect, it, vi } from "vitest";
import { createAnthropicProvider } from "./anthropic-provider";

function sseResponse(frames: string[]): Response {
  const encoder = new TextEncoder();
  const chunks = frames.map((frame) => encoder.encode(frame));
  return new Response(new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  }), { status: 200, headers: { "content-type": "text/event-stream" } });
}

describe("Anthropic streamed provider", () => {
  it("forwards text deltas, collects tool input, and requires a completion event", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => sseResponse([
      'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"שלום "}}\n\n',
      'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"עולם"}}\n\n',
      'event: content_block_start\ndata: {"type":"content_block_start","index":1,"content_block":{"type":"tool_use","id":"tool-1","name":"search_history","input":{}}}\n\n',
      'event: content_block_delta\ndata: {"type":"content_block_delta","index":1,"delta":{"type":"input_json_delta","partial_json":"{\\\"query\\\":\\\"עבר\\\"}"}}\n\n',
      'event: message_delta\ndata: {"type":"message_delta","delta":{"stop_reason":"tool_use"}}\n\n',
      'event: message_stop\ndata: {"type":"message_stop"}\n\n',
    ]));
    const provider = createAnthropicProvider({ apiKey: "server-secret", mainModel: "main", quickModel: "quick", fetchImpl });
    const deltas: string[] = [];
    const result = await provider.stream?.({ tier: "main", system: [{ text: "system", cacheable: false }],
      turns: [{ role: "user", text: "remember" }], maxOutputTokens: 100 }, (delta) => deltas.push(delta));

    expect(result?.text).toBe("שלום עולם");
    expect(deltas).toEqual(["שלום ", "עולם"]);
    expect(result?.stop).toBe("tool_use");
    expect(result?.toolCalls).toEqual([{ id: "tool-1", name: "search_history", input: { query: "עבר" } }]);
    const [, init] = fetchImpl.mock.calls[0] ?? [];
    expect(JSON.parse(String(init?.body))).toMatchObject({ stream: true, model: "main" });
    expect(new Headers(init?.headers).get("x-api-key")).toBe("server-secret");
  });

  it("rejects a stream that ends without message_stop", async () => {
    const provider = createAnthropicProvider({ apiKey: "secret", mainModel: "main", quickModel: "quick",
      fetchImpl: async () => sseResponse([
        'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"partial"}}\n\n',
      ]) });
    await expect(provider.stream?.({ tier: "main", system: [], turns: [{ role: "user", text: "x" }],
      maxOutputTokens: 10 }, () => undefined)).rejects.toThrow("Model stream ended before completion");
  });
});
