// @vitest-environment jsdom
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";
import { createCompanionClient } from "./client";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("cancels a prior identity's Companion stream and ignores later deltas", async () => {
  const client = { auth: { getSession: vi.fn().mockResolvedValue({
    data: { session: { access_token: "old-owner-token" } }, error: null,
  }) } } as unknown as SupabaseClient;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('event: delta\ndata: {"text":"first"}\n\n'));
    },
    cancel() { onCancel(); },
  }), { headers: { "content-type": "text/event-stream" } })));
  const controller = new AbortController();
  const onDelta = vi.fn();
  const onCancel = vi.fn();
  const sending = createCompanionClient(client).send(null, "hello", null, "request-1", { onDelta }, controller.signal);

  await vi.waitFor(() => expect(onDelta).toHaveBeenCalledWith("first"));
  controller.abort();

  await expect(sending).rejects.toThrow();
  expect(onCancel).toHaveBeenCalledOnce();
  expect(onDelta).not.toHaveBeenCalledWith("stale");
});
