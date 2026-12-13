// @vitest-environment jsdom
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_GUEST_STORAGE_KEY, LocalGuestRepository } from "pic-adapter-local-guest";
import type { FinalizedSymptomGroup, PlayerSession, RepositoryPort } from "pic-engine";
import { compositionRoot } from "./composition-root";
import {
  assembleGuestSnapshotForPendingGate,
  promoteWithAuthenticatedRepository,
  signInWithCredentials,
} from "./promote-path";
import { createInMemoryAuthenticatedPort } from "./test-support/in-memory-authenticated-port";

function buildFinalizedGroup(overrides: Partial<FinalizedSymptomGroup> = {}): FinalizedSymptomGroup {
  return {
    id: randomUUID(),
    name: "Lower Back",
    symptoms: [],
    created_at: new Date().toISOString(),
    joint_treatment_muscle_test: "together",
    joint_treatment_test_at: new Date().toISOString(),
    ...overrides,
  };
}

function buildPlayerSession(groupId: string, overrides: Partial<PlayerSession> = {}): PlayerSession {
  return {
    id: randomUUID(),
    treatment_id: "treatment-fixture",
    linked_group_id: groupId,
    units: [{ unit_id: "a", state: "completed" }],
    terminal_nemar_response: "yes",
    success_declared: false,
    finished_at: null,
    integrating_reason: null,
    ...overrides,
  };
}

function storageHasGuestEntityData(raw: string | null): boolean {
  if (raw === null) {
    return false;
  }
  const snapshot = JSON.parse(raw) as {
    groups?: Record<string, unknown>;
    playerSessions?: Record<string, unknown>;
  };
  return (
    Object.keys(snapshot.groups ?? {}).length > 0 || Object.keys(snapshot.playerSessions ?? {}).length > 0
  );
}

describe("assembleGuestSnapshotForPendingGate", () => {
  let guestRepository: LocalGuestRepository;

  beforeEach(() => {
    localStorage.clear();
    guestRepository = new LocalGuestRepository();
  });

  it("returns null when no pending finish request", async () => {
    await expect(assembleGuestSnapshotForPendingGate(guestRepository)).resolves.toBeNull();
  });

  it("returns group+session for a gated guest session", async () => {
    const group = buildFinalizedGroup();
    const session = buildPlayerSession(group.id);
    await guestRepository.saveGroup(group);
    await guestRepository.savePlayerSession(session);
    await guestRepository.saveGuestSessionGate({
      gateTriggered: true,
      pendingFinishRequest: { sessionId: session.id, kind: "finish" },
    });

    const snapshot = await assembleGuestSnapshotForPendingGate(guestRepository);
    expect(snapshot).toEqual({ group: { ...group, revision: 0 }, playerSession: session });
    expect(snapshot).not.toHaveProperty("promotionPayloadVersion");
  });

  it("returns group: null for a gated guest session with no linked Symptom Group (ticket 08)", async () => {
    const session = buildPlayerSession("unused-group-id", { linked_group_id: null });
    await guestRepository.savePlayerSession(session);
    await guestRepository.saveGuestSessionGate({
      gateTriggered: true,
      pendingFinishRequest: { sessionId: session.id, kind: "finish" },
    });

    const snapshot = await assembleGuestSnapshotForPendingGate(guestRepository);
    expect(snapshot).toEqual({ group: null, playerSession: session });
  });

  it("returns null when the pending session's own row cannot be found, even if unlinked", async () => {
    await guestRepository.saveGuestSessionGate({
      gateTriggered: true,
      pendingFinishRequest: { sessionId: "missing-session", kind: "finish" },
    });

    await expect(assembleGuestSnapshotForPendingGate(guestRepository)).resolves.toBeNull();
  });
});
describe("promoteWithAuthenticatedRepository", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("swaps to Supabase before promote and rolls back on failure", async () => {
    const { repositoryPort, sessionEngineActions, sessionEngineStore } = compositionRoot;
    const guestProvider = repositoryPort.getProvider();

    const group = buildFinalizedGroup();
    const session = buildPlayerSession(group.id);
    await repositoryPort.saveGroup(group);
    await repositoryPort.savePlayerSession(session);
    await sessionEngineActions.onFinishRequested(session.id, "finish");

    const failingPort: RepositoryPort = {
      ...(guestProvider as RepositoryPort),
      async promoteGuestToAccount() {
        throw new Error("network drop");
      },
    };

    const registerAuthenticatedPort = vi.fn();

    await promoteWithAuthenticatedRepository({
      delegatingPort: repositoryPort,
      authenticatedPort: failingPort,
      guestSnapshot: { group, playerSession: session },
      newUserId: "user-rollback",
      promote: sessionEngineActions.promote.bind(sessionEngineActions),
      getPromotionStatus: () => sessionEngineStore.getSnapshot().promotionStatus,
      registerAuthenticatedPort,
    });

    expect(registerAuthenticatedPort).toHaveBeenCalledWith(failingPort);
    expect(repositoryPort.getProvider()).toBe(guestProvider);
    expect(sessionEngineStore.getSnapshot().promotionStatus).toBe("failed");
  });

  it.each(["he", "en"])("preserves %s preference through promotion without therapeutic payload leakage", async (locale) => {
    vi.resetModules();
    localStorage.clear();
    localStorage.setItem("pic-web.locale.v1", locale);
    const { compositionRoot: root } = await import("./composition-root");
    const { repositoryPort, sessionEngineActions, promotePathActions, sessionEngineStore } = root;
    const group = buildFinalizedGroup();
    const session = buildPlayerSession(group.id);
    await repositoryPort.saveGroup(group);
    await repositoryPort.savePlayerSession(session);
    expect(storageHasGuestEntityData(localStorage.getItem(DEFAULT_GUEST_STORAGE_KEY))).toBe(true);

    const authenticatedPort = createInMemoryAuthenticatedPort();
    const promotion = vi.spyOn(authenticatedPort, "promoteGuestToAccount");
    const timeline = vi.spyOn(authenticatedPort, "appendTimelineEvent");
    await sessionEngineActions.onFinishRequested(session.id, "finish");
    const pendingSnapshot = await promotePathActions.assembleGuestSnapshotForPendingGate();
    expect(pendingSnapshot).toEqual({
      group: { ...group, revision: 0 }, playerSession: session, promotionPayloadVersion: 3,
    });

    await promotePathActions.promoteWithAuthenticatedRepository(
      authenticatedPort,
      pendingSnapshot!,
      "user-success",
    );

    expect(localStorage.getItem(DEFAULT_GUEST_STORAGE_KEY)).toBeNull();
    expect(repositoryPort.getProvider()).toBe(authenticatedPort);
    expect(sessionEngineStore.getSnapshot().promotionStatus).toBe("succeeded");
    expect(localStorage.getItem("pic-web.locale.v1")).toBe(locale);
    expect(promotion).toHaveBeenCalledWith({
      idempotencyKey: group.id, group: { ...group, revision: 0 }, playerSession: session,
      newUserId: "user-success", promotionPayloadVersion: 3,
    });
    expect(await authenticatedPort.getGroup(group.id)).toEqual({ ...group, revision: 0 });
    expect(await authenticatedPort.getPlayerSession(session.id)).toEqual({
      ...session, success_declared: true, finished_at: expect.any(String),
    });
    for (const [event] of timeline.mock.calls) {
      expect(event).toEqual({
        log_type: "treatment_execution", treatment_id: session.treatment_id,
        library_row_id: expect.any(String), linked_group_id: group.id, metadata: null,
      });
    }
    promotion.mockRestore();
    timeline.mockRestore();
  });

  it("promotes an unlinked session (group: null) successfully via assembleGuestSnapshotForPendingGate (ticket 08)", async () => {
    vi.resetModules();
    localStorage.clear();
    const { compositionRoot: root } = await import("./composition-root");
    const { repositoryPort, sessionEngineActions, promotePathActions, sessionEngineStore } = root;
    const session = buildPlayerSession("unused-group-id", { linked_group_id: null });
    await repositoryPort.savePlayerSession(session);

    const guestRepository = repositoryPort.getProvider() as LocalGuestRepository;
    await sessionEngineActions.onFinishRequested(session.id, "finish");
    await guestRepository.saveGuestSessionGate({
      gateTriggered: true,
      pendingFinishRequest: { sessionId: session.id, kind: "finish" },
    });

    const guestSnapshot = await promotePathActions.assembleGuestSnapshotForPendingGate();
    expect(guestSnapshot).toEqual({ group: null, playerSession: session });

    const authenticatedPort = createInMemoryAuthenticatedPort();
    await promotePathActions.promoteWithAuthenticatedRepository(
      authenticatedPort,
      guestSnapshot!,
      "user-unlinked-success",
    );

    expect(sessionEngineStore.getSnapshot().promotionStatus).toBe("succeeded");
    expect(repositoryPort.getProvider()).toBe(authenticatedPort);
    // The gated Finish request completes as part of promote() (SessionEngine's own replay), so the
    // promoted row is success_declared afterward - not a byte-for-byte echo of the pre-promotion fixture.
    const promoted = await authenticatedPort.getPlayerSession(session.id);
    expect(promoted?.success_declared).toBe(true);
    expect(promoted?.finished_at).not.toBeNull();
    expect(promoted?.linked_group_id).toBeNull();
  });
});

describe("verified sign-in language independence", () => {
  it.each(["he", "en"])("keeps %s preference and sends only the existing password credentials", async (locale) => {
    localStorage.setItem("pic-web.locale.v1", locale);
    const client = createClient("https://auth-fixture.invalid", "fixture-anon-key", {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const user = {
      id: "account-fixture", email_confirmed_at: "2026-10-11", app_metadata: {}, user_metadata: {},
      aud: "authenticated", created_at: "2026-10-11",
    };
    const signIn = vi.spyOn(client.auth, "signInWithPassword")
      .mockResolvedValue({ data: { user, session: {
        access_token: "fixture-access", refresh_token: "fixture-refresh", expires_in: 3600,
        token_type: "bearer", user,
      } }, error: null });
    const verified = vi.spyOn(client.auth, "getUser").mockResolvedValue({ data: { user }, error: null });
    const credentials = { email: "fixture@example.com", password: "  fixture-password  " };
    const result = await signInWithCredentials(client, credentials);
    expect(signIn).toHaveBeenCalledExactlyOnceWith(credentials);
    expect(result.userId).toBe("account-fixture");
    expect(localStorage.getItem("pic-web.locale.v1")).toBe(locale);
    expect(result.client).toBe(client);
    expect(verified).toHaveBeenCalledOnce();
    signIn.mockRestore();
  });
});

describe("real login promotion coordination", () => {
  afterAll(() => vi.unstubAllEnvs());

  it("deduplicates login, freezes retry work, and reuses a verified identity without another password", async () => {
    vi.resetModules();
    localStorage.clear();
    vi.stubEnv("VITE_SUPABASE_URL", "https://coordination-fixture.invalid");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "fixture-public-key");
    const path = await import("./promote-path");
    const user = { id: randomUUID(), email_confirmed_at: "2026-10-14", app_metadata: {}, user_metadata: {},
      aud: "authenticated", created_at: "2026-10-14" };
    const client = createClient("https://coordination-fixture.invalid", "fixture-public-key", {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: async () => new Response(JSON.stringify([{ id: user.id }]), { status: 200 }) },
    });
    vi.spyOn(path, "createSupabaseBrowserClient").mockReturnValue(client);
    const signIn = vi.spyOn(client.auth, "signInWithPassword").mockResolvedValue({
      data: { user, session: {
        user, access_token: "fixture-access", refresh_token: "fixture-refresh", expires_in: 3600, token_type: "bearer",
      } }, error: null,
    });
    let release!: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    const getUser = vi.spyOn(client.auth, "getUser").mockImplementation(async () => {
      await held;
      return { data: { user }, error: null };
    });
    const repository = path.createSupabaseRepositoryFromClient(client);
    const rpc = vi.spyOn(repository, "promoteGuestToAccount").mockRejectedValue(new Error("RPC unavailable"));
    let rejectRpc!: (error: Error) => void;
    rpc.mockImplementationOnce(() => new Promise((_, reject) => { rejectRpc = reject; }));
    vi.spyOn(path, "createSupabaseRepositoryFromClient").mockReturnValue(repository);
    const { compositionRoot: root } = await import("./composition-root");
    const group = buildFinalizedGroup();
    const session = buildPlayerSession(group.id);
    await root.repositoryPort.saveGroup(group);
    await root.repositoryPort.savePlayerSession(session);
    await root.sessionEngineActions.onFinishRequested(session.id, "finishAnyway");
    const guest = root.repositoryPort.getProvider();
    let finishWrite!: () => void;
    const pendingWrite = new Promise<void>((resolve) => { finishWrite = resolve; });
    const save = guest.savePlayerSession.bind(guest);
    vi.spyOn(guest, "savePlayerSession").mockImplementationOnce(async (record) => {
      await pendingWrite;
      await save(record);
    });
    const write = root.playerEngineActions.respondTerminalNemar(session.id, "no");
    const credentials = { email: "fixture@example.com", password: "  unchanged secret  " };
    const first = root.promotePathActions.signInAndPromote(credentials);
    const duplicate = root.promotePathActions.signInAndPromote(credentials);
    await Promise.resolve();
    expect(signIn).not.toHaveBeenCalled();
    finishWrite();
    await write;
    release();
    await vi.waitFor(() => expect(rpc).toHaveBeenCalledOnce());
    await expect(root.groupEngineActions.createDraftGroup("Must wait for saving")).rejects.toThrow("Saving is pending");
    let resetSettled = false;
    const reset = root.inquiryResetActions.resetInquiry().then((result) => { resetSettled = true; return result; });
    await Promise.resolve();
    expect(resetSettled).toBe(false);
    rejectRpc(new Error("RPC unavailable"));
    await Promise.all([first, duplicate]);
    expect(await reset).toBe("confirmation");
    expect(signIn).toHaveBeenCalledExactlyOnceWith(credentials);
    expect(rpc).toHaveBeenCalledTimes(1);
    const original = rpc.mock.calls[0]![0];
    expect(original.playerSession.terminal_nemar_response).toBe("no");
    expect(root.promotePathActions.hasVerifiedIdentity()).toBe(true);
    expect(root.repositoryPort.getProvider()).not.toBe(repository);
    await root.repositoryPort.savePlayerSession({ ...session, terminal_nemar_response: "yes" });
    await root.promotePathActions.signInAndPromote();
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(rpc.mock.calls[1]![0]).toEqual(original);
    expect((await root.repositoryPort.getGuestSessionGate()).pendingFinishRequest?.kind).toBe("finishAnyway");
    getUser.mockResolvedValue({ data: { user: { ...user, id: randomUUID() } }, error: null });
    await expect(root.promotePathActions.signInAndPromote()).rejects.toThrow("identity");
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(root.promotePathActions.hasVerifiedIdentity()).toBe(false);
    vi.restoreAllMocks();
  });
});
