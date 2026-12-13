import { GateFocusProvider } from "./gate-focus-context";
/**
 * React Context boundary (ticket 14) between `./composition-root.ts` and every screen/component: this is
 * how the tree reaches the one composition-root-constructed `SessionEngine`'s state and actions "with no
 * prop-drilling required, but no adapter import outside this one composition point" (ticket 14 DoD).
 */
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { SessionState } from "pic-engine";
import { compositionRoot } from "./composition-root";
import { inquiryDraftStore, inquiryGenerationStore } from "./inquiry-lifecycle";

type SessionEngineActions = typeof compositionRoot.sessionEngineActions;
type PromotePathActions = typeof compositionRoot.promotePathActions;

interface SessionEngineContextValue {
  actions: SessionEngineActions;
  promotePathActions: PromotePathActions;
  authActions: typeof compositionRoot.authActions;
  authReady: boolean;
}

const SessionEngineContext = createContext<SessionEngineContextValue | null>(null);

/** Wraps the whole app once, at the top (see `App.tsx`) - never re-constructed by a re-render. */
export function SessionEngineProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  useEffect(() => {
    const stop = compositionRoot.authLifecycle.start();
    setAuthReady(true);
    return stop;
  }, []);
  const identity = useSyncExternalStore(compositionRoot.authPresentationStore.subscribe,
    compositionRoot.authPresentationStore.getSnapshot);
  const generation = useSyncExternalStore(inquiryGenerationStore.subscribe, inquiryGenerationStore.getSnapshot);
  const value: SessionEngineContextValue = {
    actions: compositionRoot.sessionEngineActions,
    promotePathActions: compositionRoot.promotePathActions,
    authActions: compositionRoot.authActions,
    authReady,
  };
  return <SessionEngineContext.Provider value={value}>
    <GateFocusProvider owner={identity.owner} generation={generation}>{children}</GateFocusProvider>
  </SessionEngineContext.Provider>;
}

function useSessionEngineContext(): SessionEngineContextValue {
  const value = useContext(SessionEngineContext);
  if (value === null) {
    throw new Error("SessionEngine hooks must be used within a SessionEngineProvider");
  }
  return value;
}

/**
 * The Dumb Reflection read hook (ticket 14): the only way any component reads `SessionEngine` state.
 * Every conditional a component renders should be a direct read of this hook's return value, never a
 * re-derivation of it.
 */
export function useSessionEngineState(): SessionState {
  useSessionEngineContext(); // enforces the provider boundary even though the store itself is module-scoped
  const { subscribe, getSnapshot } = compositionRoot.sessionEngineStore;
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Web save bookkeeping remains separate from the active engine's truthful therapeutic state. */
export function usePromotionRecoveryState() {
  useSessionEngineContext();
  const { subscribe, getSnapshot } = compositionRoot.promotionRecoveryStore;
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function useVerificationPending() {
  useSessionEngineContext();
  const { subscribe, getSnapshot } = compositionRoot.verificationStore;
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** The only way any component may trigger a `SessionEngine` mutation. */
export function useSessionEngineActions(): SessionEngineActions {
  return useSessionEngineContext().actions;
}

/** Promote-path actions from the composition root (Wave 8 ticket 08-01). */
export function usePromotePathActions(): PromotePathActions {
  return useSessionEngineContext().promotePathActions;
}

/** Ordinary sign-in and registration do not imply Guest-work promotion. */
export function useAuthActions() {
  return useSessionEngineContext().authActions;
}

/** True after the shared Auth lifecycle has installed its Supabase session listener. */
export function useAuthLifecycleReady(): boolean {
  return useSessionEngineContext().authReady;
}

/** Restored identity is not a claim that local therapeutic work is saved. */
export function useAuthIdentity() {
  useSessionEngineContext();
  return useSyncExternalStore(compositionRoot.authPresentationStore.subscribe,
    compositionRoot.authPresentationStore.getSnapshot);
}

export function useAuthenticatedDraft() {
  const { subscribe, getSnapshot } = compositionRoot.authenticatedDraft.store;
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Whether any current screen has an edited local inquiry draft that has not been anchored. */
export function useInquiryDraftState(): boolean {
  useSessionEngineContext();
  return useSyncExternalStore(inquiryDraftStore.subscribe, inquiryDraftStore.getSnapshot);
}
