// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthPromptProvider } from "../auth-prompt-context";
import { AuthControl } from "../AuthControl";
import { LocaleProvider } from "../i18n/locale-provider";
import type { CompanionMemoryData } from "./protocol";
import { CompanionClientError } from "./client";

const { mockClient, mockIdentity, mockAuthActions, mockCompanionAvailable } = vi.hoisted(() => ({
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
  mockAuthActions: { signOut: vi.fn() },
  mockCompanionAvailable: { value: true },
}));

vi.mock("../composition-root", () => ({ compositionRoot: { companionAccess: {
  getClient: () => mockCompanionAvailable.value ? {} : null, getActiveTreatmentName: async () => null,
}, authPresentationStore: { getSnapshot: () => mockIdentity.snapshot } } }));
vi.mock("./client", () => ({ createCompanionClient: () => mockClient,
  CompanionClientError: class CompanionClientError extends Error {
    constructor(readonly code: string, message: string) { super(message); }
  } }));
vi.mock("../session-engine-context", async () => {
  const react = await vi.importActual<typeof import("react")>("react");
  return { useAuthIdentity: () => react.useSyncExternalStore((listener) => {
    mockIdentity.listeners.add(listener);
    return () => mockIdentity.listeners.delete(listener);
  }, () => mockIdentity.snapshot), useAuthActions: () => mockAuthActions };
});

import { CompanionScreen } from "./CompanionScreen";

const memory: CompanionMemoryData = {
  decisions: [], preferences: [{ id: "pref-1", text: "בקצב איטי", source: "conversation",
    updated_at: "2026-12-08T00:00:00.000Z" }], dated_ratings: [], agreements: [], practices: [], journal: [],
};

function renderCompanion() {
  return render(<AuthPromptProvider><CompanionScreen /></AuthPromptProvider>);
}

function renderCompanionWithSharedAuthControl() {
  return render(<LocaleProvider><AuthPromptProvider>
    <CompanionScreen authControl={<AuthControl target="companion" />} />
  </AuthPromptProvider></LocaleProvider>);
}

describe("Companion memory controls", () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  beforeEach(() => {
    vi.clearAllMocks();
    mockIdentity.snapshot = { status: "verified", owner: "owner-a", sessionOwner: "owner-a", revision: 1,
      scopeGeneration: 1 };
    mockIdentity.listeners.clear();
    mockCompanionAvailable.value = true;
    window.location.hash = "#companion";
    mockAuthActions.signOut.mockReset().mockImplementation(async () => {
      mockIdentity.snapshot = { status: "reauthenticate", owner: "owner-a", sessionOwner: null, revision: 2,
        scopeGeneration: 2 };
      act(() => { for (const listener of mockIdentity.listeners) listener(); });
    });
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
    fireEvent.click(await screen.findByRole("button", { name: "מה המלווה זוכרת" }));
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
    fireEvent.click(await screen.findByRole("button", { name: "מה המלווה זוכרת" }));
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
    const composer = await screen.findByLabelText("ההודעה שלך");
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
    fireEvent.change(await screen.findByLabelText("ההודעה שלך"), { target: { value: "בדיקה" } });
    fireEvent.click(await screen.findByRole("button", { name: "שליחה" }));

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
    fireEvent.click(await screen.findByRole("button", { name: "מה המלווה זוכרת" }));
    expect(await screen.findByDisplayValue("בקצב איטי")).toBeTruthy();
    fireEvent.change(await screen.findByLabelText("ההודעה שלך"), { target: { value: "טיוטה קודמת" } });
    fireEvent.click(await screen.findByRole("button", { name: "שליחה" }));
    expect(await screen.findByText("תשובה זמנית · עדיין לא נשמרה")).toBeTruthy();

    mockIdentity.snapshot = { status: "reauthenticate", owner: "owner-a", sessionOwner: null, revision: 2,
      scopeGeneration: 2 };
    act(() => { for (const listener of mockIdentity.listeners) listener(); });

    expect(screen.queryByText("פרטי חשבון קודם")).toBeNull();
    expect(screen.queryByText("תשובה זמנית · עדיין לא נשמרה")).toBeNull();
    expect(screen.queryByDisplayValue("בקצב איטי")).toBeNull();
    expect(screen.getByText(/כדי להמשיך, התחברי לחשבון PIC/)).toBeTruthy();
    expect(screen.queryByText("המלווה חושבת…")).toBeNull();
    handlers.onDelta("תשובה מאוחרת");
    expect(screen.queryByText("תשובה מאוחרת")).toBeNull();
    expect(mockClient.send.mock.calls[0]?.[5].aborted).toBe(true);
    finishSend();
    await waitFor(() => expect(mockClient.send).toHaveBeenCalledOnce());
  });

  it("shows the closed-staging denial only for the server's not_allowed response", async () => {
    mockClient.checkAccess.mockRejectedValue(new CompanionClientError("not_allowed", "denied"));
    mockClient.listConversations.mockResolvedValue([{ id: "private", title: "שיחה פרטית" }]);
    renderCompanion();

    expect((await screen.findByRole("status")).textContent).toContain("בודקת גישה");
    expect(await screen.findByRole("region", { name: "הגישה למלווה" })).toBeTruthy();
    expect(screen.getByText(/נמצאת כעת בשלבי פיתוח פעילים/)).toBeTruthy();
    expect(screen.getByText(/מוגבלת לנסייניות מורשות בלבד/)).toBeTruthy();
    expect(screen.getByText(/כדי לבקש הרשאת נסיינית, פני לסיגל/)).toBeTruthy();
    expect(screen.queryByText("שיחה פרטית")).toBeNull();
    expect(screen.queryByRole("textbox", { name: "ההודעה שלך" })).toBeNull();
    expect(screen.queryByRole("button", { name: "מה המלווה זוכרת" })).toBeNull();
    expect(window.location.hash).toBe("#companion");
  });

  it("offers sign-out directly on denial and preserves the Companion route", async () => {
    mockClient.checkAccess.mockRejectedValue(new CompanionClientError("not_allowed", "denied"));
    renderCompanion();
    const denial = await screen.findByRole("region", { name: "הגישה למלווה" });

    fireEvent.click(within(denial).getByRole("button", { name: "התנתקות" }));

    await waitFor(() => expect(mockAuthActions.signOut).toHaveBeenCalledOnce());
    expect(window.location.hash).toBe("#companion");
    expect(screen.queryByRole("region", { name: "הגישה למלווה" })).toBeNull();
    expect(await screen.findByText(/כדי להמשיך, התחברי לחשבון/)).toBeTruthy();
  });

  it("keeps sign-out failure visible after Auth moves into reconciliation", async () => {
    mockClient.checkAccess.mockRejectedValue(new CompanionClientError("not_allowed", "denied"));
    mockAuthActions.signOut.mockImplementationOnce(async () => {
      mockIdentity.snapshot = { status: "reauthenticate", owner: "owner-a", sessionOwner: null, revision: 2,
        scopeGeneration: 2 };
      act(() => { for (const listener of mockIdentity.listeners) listener(); });
      throw new Error("private provider error");
    });
    renderCompanion();
    const denial = await screen.findByRole("region", { name: "הגישה למלווה" });

    fireEvent.click(within(denial).getByRole("button", { name: "התנתקות" }));

    expect((await screen.findByRole("alert")).textContent).toContain("לא הצלחנו לנתק את החשבון");
    expect(screen.getByText(/כדי להמשיך, התחברי לחשבון PIC/)).toBeTruthy();
    expect(screen.queryByText("private provider error")).toBeNull();
    expect(window.location.hash).toBe("#companion");
  });

  it("signs out and opens the shared Auth prompt when switching accounts", async () => {
    mockClient.checkAccess.mockRejectedValue(new CompanionClientError("not_allowed", "denied"));
    renderCompanionWithSharedAuthControl();
    const denial = await screen.findByRole("region", { name: "הגישה למלווה" });

    fireEvent.click(within(denial).getByRole("button", { name: "החלפת חשבון" }));

    expect(await screen.findByLabelText("כתובת אימייל")).toBeTruthy();
    expect(mockAuthActions.signOut).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("#companion");
  });

  it("offers retry for temporary access failures and resolves back to chat", async () => {
    mockClient.checkAccess.mockRejectedValueOnce(new Error("network unavailable")).mockResolvedValueOnce(undefined);
    mockClient.listConversations.mockResolvedValue([]);
    renderCompanion();

    expect((await screen.findByRole("alert")).textContent).toContain("לא ניתן לבדוק את הגישה כרגע");
    fireEvent.click(screen.getByRole("button", { name: "ניסיון נוסף" }));

    expect(await screen.findByRole("textbox", { name: "ההודעה שלך" })).toBeTruthy();
    expect(mockClient.checkAccess).toHaveBeenCalledTimes(2);
  });

  it("keeps retry available when Companion configuration is missing", async () => {
    mockCompanionAvailable.value = false;
    renderCompanion();

    expect(await screen.findByRole("button", { name: "ניסיון נוסף" })).toHaveProperty("disabled", false);
    fireEvent.click(screen.getByRole("button", { name: "ניסיון נוסף" }));

    expect(await screen.findByRole("button", { name: "ניסיון נוסף" })).toHaveProperty("disabled", false);
    expect(mockClient.checkAccess).not.toHaveBeenCalled();
  });

  it("shows the sign-in prompt state without mistaking signed-out or unconfirmed sessions for denial", () => {
    mockIdentity.snapshot = { status: "guest", owner: null, sessionOwner: null, revision: 1, scopeGeneration: 1 };
    renderCompanion();

    expect(screen.getByText(/כדי להמשיך, התחברי לחשבון/)).toBeTruthy();
    expect(screen.queryByRole("region", { name: "הגישה למלווה" })).toBeNull();
    expect(mockClient.checkAccess).not.toHaveBeenCalled();
  });

  it("keeps access pending until Auth identity verification completes", () => {
    mockIdentity.snapshot = { status: "checking", owner: null, sessionOwner: null, revision: 0, scopeGeneration: 0 };
    renderCompanion();

    expect(screen.getByRole("status").textContent).toContain("בודקת את מצב ההתחברות");
    expect(screen.queryByRole("region", { name: "הגישה למלווה" })).toBeNull();
    expect(mockClient.checkAccess).not.toHaveBeenCalled();
  });
});
