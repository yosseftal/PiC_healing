// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CompanionMemoryData } from "./protocol";

const { mockClient, mockIdentity } = vi.hoisted(() => ({
  mockClient: {
    checkAccess: vi.fn(), listConversations: vi.fn(), listMessages: vi.fn(), send: vi.fn(),
    getMemory: vi.fn(), mergeMemoryEntry: vi.fn(), deleteMemoryEntry: vi.fn(), clearMemory: vi.fn(),
    refreshMemory: vi.fn(),
  },
  mockIdentity: {
    snapshot: { status: "verified", owner: "owner-a", sessionOwner: "owner-a", revision: 1, scopeGeneration: 1 } as {
      status: string; owner: string | null; sessionOwner: string | null; revision: number; scopeGeneration: number;
    },
    listeners: new Set<() => void>(),
  },
}));

vi.mock("../composition-root", () => ({ compositionRoot: { companionAccess: {
  getClient: () => ({}), getActiveTreatmentName: async () => null,
}, authPresentationStore: { getSnapshot: () => mockIdentity.snapshot } } }));
vi.mock("./client", () => ({ createCompanionClient: () => mockClient,
  CompanionClientError: class CompanionClientError extends Error { code = "error"; } }));
vi.mock("../session-engine-context", async () => {
  const react = await vi.importActual<typeof import("react")>("react");
  return { useAuthIdentity: () => react.useSyncExternalStore((listener) => {
    mockIdentity.listeners.add(listener);
    return () => mockIdentity.listeners.delete(listener);
  }, () => mockIdentity.snapshot) };
});

import { CompanionScreen } from "./CompanionScreen";

const memory: CompanionMemoryData = {
  decisions: [], preferences: [{ id: "pref-1", text: "בקצב איטי", source: "conversation",
    updated_at: "2026-12-08T00:00:00.000Z" }], dated_ratings: [], agreements: [], practices: [], journal: [],
};

describe("Companion memory controls", () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  beforeEach(() => {
    vi.clearAllMocks();
    mockIdentity.snapshot = { status: "verified", owner: "owner-a", sessionOwner: "owner-a", revision: 1,
      scopeGeneration: 1 };
    mockIdentity.listeners.clear();
    mockClient.checkAccess.mockResolvedValue(undefined);
    mockClient.listConversations.mockResolvedValue([]);
    mockClient.getMemory.mockResolvedValue(memory);
    mockClient.mergeMemoryEntry.mockResolvedValue(undefined);
    mockClient.deleteMemoryEntry.mockResolvedValue(undefined);
  });

  it("renders the shared Auth Control in the Companion header", () => {
    render(<CompanionScreen authControl={<button type="button">התחברות / הרשמה</button>} />);

    expect(screen.getByRole("button", { name: "התחברות / הרשמה" }).closest(".companion-header-actions"))
      .toBeTruthy();
  });

  it("shows, edits, and deletes an individual memory entry", async () => {
    render(<CompanionScreen />);
    fireEvent.click(screen.getByRole("button", { name: "מה המלווה זוכרת" }));
    expect(await screen.findByDisplayValue("בקצב איטי")).toBeTruthy();

    fireEvent.change(screen.getByDisplayValue("בקצב איטי"), { target: { value: "בקצב שלי" } });
    fireEvent.click(screen.getByRole("button", { name: "שמירת תיקון" }));
    await waitFor(() => expect(mockClient.mergeMemoryEntry).toHaveBeenCalledWith("preferences",
      expect.objectContaining({ id: "pref-1", text: "בקצב שלי" }), expect.any(AbortSignal)));

    fireEvent.click(screen.getAllByRole("button", { name: "מחיקה" })[0]!);
    await waitFor(() => expect(mockClient.deleteMemoryEntry).toHaveBeenCalledWith("preferences", "pref-1",
      expect.any(AbortSignal)));
  });

  it("lets the user erase all Companion memory", async () => {
    mockClient.clearMemory.mockResolvedValue(undefined);
    render(<CompanionScreen />);
    fireEvent.click(screen.getByRole("button", { name: "מה המלווה זוכרת" }));
    expect(await screen.findByDisplayValue("בקצב איטי")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "מחיקת כל הזיכרון" }));

    await waitFor(() => expect(mockClient.clearMemory).toHaveBeenCalledOnce());
    expect(screen.queryByDisplayValue("בקצב איטי")).toBeNull();
  });

  it("preserves the draft and reuses its request id after a dropped stream", async () => {
    vi.stubGlobal("crypto", { randomUUID: vi.fn(() => "44444444-4444-4444-8444-444444444444") });
    mockClient.listMessages.mockResolvedValue([]);
    mockClient.send.mockImplementationOnce(async (_id, _text, _treatment, _requestId, handlers) => {
      handlers.onDelta("חלקי");
      throw new Error("connection dropped");
    }).mockImplementationOnce(async (_id, _text, _treatment, _requestId, handlers) => {
      handlers.onDelta("תשובה מלאה");
      return { ok: true, action: "send", conversationId: "55555555-5555-4555-8555-555555555555",
        reply: "תשובה מלאה", assistantCount: 1 };
    });
    render(<CompanionScreen />);
    const composer = screen.getByLabelText("ההודעה שלך");
    fireEvent.change(composer, { target: { value: "ההודעה המקורית" } });
    fireEvent.click(screen.getByRole("button", { name: "שליחה" }));

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("נשאר בטיוטה"));
    expect(composer).toHaveProperty("value", "ההודעה המקורית");
    expect(screen.queryByText("חלקי")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "שליחה" }));
    await waitFor(() => expect(mockClient.send).toHaveBeenCalledTimes(2));
    expect(mockClient.send.mock.calls[0]?.[3]).toBe(mockClient.send.mock.calls[1]?.[3]);
    await waitFor(() => expect(composer).toHaveProperty("value", ""));
  });

  it("renders streamed text as provisional until persistence completes", async () => {
    vi.stubGlobal("crypto", { randomUUID: vi.fn(() => "66666666-6666-4666-8666-666666666666") });
    mockClient.listMessages.mockResolvedValue([]);
    let release!: () => void;
    const pendingPersistence = new Promise<void>((resolve) => { release = resolve; });
    mockClient.send.mockImplementation(async (_id, _text, _treatment, _requestId, handlers) => {
      handlers.onDelta("מילה זורמת");
      await pendingPersistence;
      return { ok: true, action: "send", conversationId: "77777777-7777-4777-8777-777777777777",
        reply: "מילה זורמת", assistantCount: 1 };
    });
    render(<CompanionScreen />);
    fireEvent.change(screen.getByLabelText("ההודעה שלך"), { target: { value: "בדיקה" } });
    fireEvent.click(screen.getByRole("button", { name: "שליחה" }));

    expect(await screen.findByText("תשובה זמנית · עדיין לא נשמרה")).toBeTruthy();
    expect(screen.getByText("מילה זורמת")).toBeTruthy();
    release();
    await waitFor(() => expect(screen.queryByText("תשובה זמנית · עדיין לא נשמרה")).toBeNull());
  });

  it("clears private state and ignores stream callbacks when the Auth scope is detached", async () => {
    mockClient.listConversations.mockResolvedValue([{ id: "conversation-a", title: "שיחה קודמת" }]);
    mockClient.listMessages.mockResolvedValue([{ id: "message-a", role: "user", content: "פרטי חשבון קודם",
      created_at: "2026-12-13T00:00:00Z" }]);
    let finishSend!: () => void;
    const heldSend = new Promise<void>((resolve) => { finishSend = resolve; });
    let handlers!: { onDelta: (text: string) => void };
    mockClient.send.mockImplementation(async (_id, _text, _treatment, _requestId, nextHandlers) => {
      handlers = nextHandlers;
      nextHandlers.onDelta("תשובה קודמת");
      await heldSend;
      return { ok: true, action: "send", conversationId: "conversation-a", reply: "תשובה קודמת", assistantCount: 1 };
    });
    render(<CompanionScreen authControl={<button type="button">התנתקות</button>} />);
    fireEvent.click(await screen.findByRole("button", { name: "שיחה קודמת" }));
    expect(await screen.findByText("פרטי חשבון קודם")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "מה המלווה זוכרת" }));
    expect(await screen.findByDisplayValue("בקצב איטי")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("ההודעה שלך"), { target: { value: "טיוטה קודמת" } });
    fireEvent.click(screen.getByRole("button", { name: "שליחה" }));
    expect(await screen.findByText("תשובה זמנית · עדיין לא נשמרה")).toBeTruthy();

    mockIdentity.snapshot = { status: "reauthenticate", owner: "owner-a", sessionOwner: null, revision: 2,
      scopeGeneration: 2 };
    act(() => { for (const listener of mockIdentity.listeners) listener(); });

    expect(screen.queryByText("פרטי חשבון קודם")).toBeNull();
    expect(screen.queryByText("תשובה זמנית · עדיין לא נשמרה")).toBeNull();
    expect(screen.queryByDisplayValue("בקצב איטי")).toBeNull();
    expect(screen.getByLabelText("ההודעה שלך")).toHaveProperty("value", "");
    expect(screen.queryByText("המלווה חושבת…")).toBeNull();
    handlers.onDelta("תשובה מאוחרת");
    expect(screen.queryByText("תשובה מאוחרת")).toBeNull();
    expect(mockClient.send.mock.calls[0]?.[5].aborted).toBe(true);
    finishSend();
    await waitFor(() => expect(mockClient.send).toHaveBeenCalledOnce());
  });
});
