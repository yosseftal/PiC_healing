import {
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
} from "react";
import { useOptionalLocale } from "../i18n/locale-provider";
import { AuthControlSlotContext } from "../auth-control-slot";
import "./therapeutic-frame.css";

type AccessibleName =
  | {
      "aria-label": string;
      "aria-labelledby"?: never;
    }
  | {
      "aria-label"?: never;
      "aria-labelledby": string;
    };

type FrameTitle =
  | {
      "aria-labelledby"?: never;
      title: string;
    }
  | {
      "aria-labelledby": string;
      title?: never;
    };

export type TherapeuticFrameTone = "neutral" | "confirmation" | "reflection";
export type TherapeuticFrameWidth = "reading" | "wide";

type TherapeuticFrameBaseProps = {
  children: ReactNode;
  eyebrow?: ReactNode;
  progress?: ReactNode;
  quietStatus?: ReactNode;
  stageLabel: string;
  tone?: TherapeuticFrameTone;
  utilityTrigger?: ReactNode;
  navigation?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  actionsLabel?: string;
  reserveActions?: boolean;
  width?: TherapeuticFrameWidth;
};

export type TherapeuticFrameProps = TherapeuticFrameBaseProps & FrameTitle;

type LockedElement = {
  element: HTMLElement;
  overflow: string;
  overscrollBehavior: string;
};

type DocumentLock = {
  count: number;
  elements: LockedElement[];
};

const documentLocks = new WeakMap<Document, DocumentLock>();

function acquireDocumentLock(documentNode: Document): () => void {
  const activeLock = documentLocks.get(documentNode);
  if (activeLock !== undefined) {
    activeLock.count += 1;
    return () => releaseDocumentLock(documentNode);
  }

  const appRoot = documentNode.getElementById("root");
  const lockTargets = [documentNode.documentElement, documentNode.body, appRoot].filter(
    (element): element is HTMLElement => element !== null,
  );
  const elements = lockTargets.map((element) => ({
    element,
    overflow: element.style.overflow,
    overscrollBehavior: element.style.overscrollBehavior,
  }));

  for (const { element } of elements) {
    element.style.overflow = "hidden";
    element.style.overscrollBehavior = "none";
  }

  documentLocks.set(documentNode, { count: 1, elements });
  return () => releaseDocumentLock(documentNode);
}

function releaseDocumentLock(documentNode: Document): void {
  const activeLock = documentLocks.get(documentNode);
  if (activeLock === undefined) {
    return;
  }

  activeLock.count -= 1;
  if (activeLock.count > 0) {
    return;
  }

  for (const { element, overflow, overscrollBehavior } of activeLock.elements) {
    element.style.overflow = overflow;
    element.style.overscrollBehavior = overscrollBehavior;
  }
  documentLocks.delete(documentNode);
}

function useDocumentLock(): void {
  useLayoutEffect(() => {
    if (typeof document === "undefined") {
      return undefined;
    }
    return acquireDocumentLock(document);
  }, []);
}

export function TherapeuticFrame({
  children,
  eyebrow,
  progress,
  quietStatus,
  stageLabel,
  title,
  tone = "neutral",
  utilityTrigger,
  navigation,
  primaryAction,
  secondaryAction,
  actionsLabel,
  reserveActions = true,
  width = "reading",
  ...accessibleName
}: TherapeuticFrameProps) {
  const locale = useOptionalLocale();
  const authControl = useContext(AuthControlSlotContext);
  const generatedTitleId = useId();
  const titleId = title === undefined ? undefined : generatedTitleId;
  const frameLabelledBy = accessibleName["aria-labelledby"] ?? titleId;

  useDocumentLock();

  return (
    <section
      aria-labelledby={frameLabelledBy}
      className="pic-therapeutic-frame"
      data-tone={tone}
      data-width={width}
      data-actions-reserved={reserveActions}
      lang={locale?.locale}
      dir={locale?.direction}
    >
      <header className={authControl === null ? "pic-therapeutic-frame__header" :
        "pic-therapeutic-frame__header pic-therapeutic-frame__header--auth"}>
        {authControl === null ? null : <div className="pic-therapeutic-frame__auth">{authControl}</div>}
        <div className="pic-therapeutic-frame__navigation" data-testid="frame-back-slot">{navigation}</div>
        <div className="pic-therapeutic-frame__heading">
          {eyebrow === undefined ? null : (
            <div className="pic-therapeutic-frame__eyebrow">{eyebrow}</div>
          )}
          {title === undefined ? null : <h1 id={titleId} tabIndex={-1}>{title}</h1>}
          {progress === undefined ? null : (
            <div className="pic-therapeutic-frame__progress">{progress}</div>
          )}
          {quietStatus === undefined ? null : (
            <div className="pic-therapeutic-frame__status">{quietStatus}</div>
          )}
        </div>
        {utilityTrigger === undefined ? null : (
          <div className="pic-therapeutic-frame__utility">{utilityTrigger}</div>
        )}
      </header>
      <div
        aria-label={stageLabel}
        className="pic-therapeutic-frame__stage"
        role="region"
      >
        {children}
      </div>
      {reserveActions ? <footer className="pic-therapeutic-frame__footer" role="group"
        aria-label={actionsLabel ?? (locale?.locale === "he" ? "פעולות זמינות" : "Available actions")}>
        <div className="pic-frame-slot" data-testid="frame-secondary-slot">{secondaryAction}</div>
        <div className="pic-frame-slot" data-testid="frame-primary-slot">{primaryAction}</div>
      </footer> : null}
    </section>
  );
}

export type TherapeuticContentCardProps = AccessibleName & {
  children: ReactNode;
};

export function TherapeuticContentCard({
  children,
  ...accessibleName
}: TherapeuticContentCardProps) {
  return (
    <section
      {...accessibleName}
      className="pic-therapeutic-content-card"
      role="region"
      tabIndex={0}
    >
      <div className="pic-therapeutic-content-card__body">{children}</div>
    </section>
  );
}

export type TherapeuticTableScrollerProps = AccessibleName & {
  children: ReactNode;
  dir?: "auto" | "ltr" | "rtl";
};

export function TherapeuticTableScroller({
  children,
  ...accessibleName
}: TherapeuticTableScrollerProps) {
  return (
    <div
      {...accessibleName}
      className="pic-therapeutic-table-scroller"
      role="region"
      tabIndex={0}
    >
      {children}
    </div>
  );
}
