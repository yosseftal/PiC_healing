import { createContext } from "react";
import type { ReactNode } from "react";

/** Optional App-level account control rendered inside each Main App therapeutic frame header. */
export const AuthControlSlotContext = createContext<ReactNode>(null);
