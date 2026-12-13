import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from "react";

type OpenPrompt = () => void;
type AuthPromptContextValue = {
  register: (openPrompt: OpenPrompt) => () => void;
  request: () => boolean;
};

const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const openPrompt = useRef<OpenPrompt | null>(null);
  const register = useCallback((open: OpenPrompt) => {
    openPrompt.current = open;
    return () => {
      if (openPrompt.current === open) openPrompt.current = null;
    };
  }, []);
  const request = useCallback(() => {
    if (openPrompt.current === null) return false;
    openPrompt.current();
    return true;
  }, []);
  const value = useMemo(() => ({ register, request }), [register, request]);
  return <AuthPromptContext.Provider value={value}>{children}</AuthPromptContext.Provider>;
}

export function useAuthPromptRegistrar() {
  const context = useContext(AuthPromptContext);
  return context?.register ?? (() => () => undefined);
}

export function useAuthPromptRequest() {
  const context = useContext(AuthPromptContext);
  return context?.request ?? (() => false);
}
