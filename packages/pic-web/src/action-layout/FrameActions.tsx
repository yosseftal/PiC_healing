import { ArrowLeft, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import "./frame-actions.css";

export type FrameActionProps = ComponentProps<"button"> & { intent?: "primary" | "secondary" | "quiet" };

/** Shared workflow variants; labels and native form behavior remain the caller's responsibility. */
export function FrameAction({ intent = "primary", className = "", type = "button", ...props }: FrameActionProps) {
  return <button {...props} type={type} className={`pic-frame-action ${className}`} data-intent={intent} />;
}

export function FrameNavigation({ children, ...props }: ComponentProps<"button">) {
  return <FrameAction {...props} intent="quiet" className="pic-frame-icon" aria-label={props["aria-label"] ??
    (typeof children === "string" ? children : undefined)}>
    <ArrowLeft aria-hidden="true" className="pic-frame-back-arrow" size={22} />
    <span className="sr-only">{children}</span>
  </FrameAction>;
}

export function OverlayClose({ children, ...props }: ComponentProps<"button">) {
  return <FrameAction {...props} intent="quiet" className="pic-frame-icon">
    <X aria-hidden="true" size={22} /><span className="sr-only">{children}</span>
  </FrameAction>;
}

export function OverlayHeader({ children, close }: { children: ReactNode; close: ReactNode }) {
  return <header className="pic-overlay-header"><div className="pic-overlay-header__title">{children}</div>{close}</header>;
}
