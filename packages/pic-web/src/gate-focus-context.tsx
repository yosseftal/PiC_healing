import { createContext, useContext, useMemo, type ReactNode, type RefObject } from "react";

const GateFocusContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** UI-only invoker ownership; a replaced owner or inquiry receives a fresh capture slot. */
export function GateFocusProvider({ children, owner, generation }: {
  children: ReactNode; owner: string | null; generation: number;
}) {
  const invoker = useMemo<RefObject<HTMLElement | null>>(() => ({ current: null }), [owner, generation]);
  return <GateFocusContext.Provider value={invoker}>{children}</GateFocusContext.Provider>;
}

export function useGateFocus() {
  const invoker = useContext(GateFocusContext);
  if (invoker === null) throw new Error("Gate focus requires a SessionEngineProvider");
  return invoker;
}

export function isRestorableFocusTarget(node: HTMLElement | null | undefined): node is HTMLElement {
  return Boolean(node?.isConnected && node !== document.body && node !== document.documentElement &&
    !node.matches(":disabled") && !node.closest("[hidden],[inert],[aria-hidden='true']"));
}
