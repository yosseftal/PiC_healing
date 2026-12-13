import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { authFeedback, type AuthFeedback } from "./auth-feedback";
import { type AuthReturnTarget } from "./auth-callback";
import { useAuthActions, useAuthIdentity } from "./session-engine-context";
import { useLocale } from "./i18n/locale-provider";
import { useAuthPromptRegistrar } from "./auth-prompt-context";
import { UTILITY_CONTROL } from "./control-affordance";
import "./auth-control.css";

type AuthMode = "login" | "register";

export function AuthControl({
  target,
  callbackFeedback = null,
}: {
  target: AuthReturnTarget;
  callbackFeedback?: AuthFeedback | null;
}) {
  const { message, locale, direction } = useLocale();
  const identity = useAuthIdentity();
  const actions = useAuthActions();
  const registerAuthPrompt = useAuthPromptRegistrar();
  const id = useId();
  const [open, setOpen] = useState(callbackFeedback !== null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<AuthFeedback | null>(callbackFeedback);
  const [verificationPending, setVerificationPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [validation, setValidation] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => registerAuthPrompt(() => {
    setMode("login");
    setName("");
    setEmail("");
    setPassword("");
    setFeedback(null);
    setVerificationPending(false);
    setValidation(false);
    setOpen(true);
  }), [registerAuthPrompt]);

  if (identity.status === "checking") {
    return <span className="pic-auth-control-status" role="status">{message("auth.checking").text}</span>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    const valid = event.currentTarget.checkValidity() && (mode !== "register" || name.trim() !== "");
    if (!valid) { setValidation(true); return; }
    busyRef.current = true;
    setBusy(true);
    setValidation(false);
    setFeedback(null);
    setPassword("");
    try {
      if (mode === "register") {
        const result = await actions.register({ name, email: email.trim(), password }, target);
        if (result === "verification-pending") {
          setVerificationPending(true);
          return;
        }
      } else {
        await actions.signIn({ email: email.trim(), password });
      }
      setVerificationPending(false);
      setOpen(false);
    } catch (error) {
      setFeedback(authFeedback(error));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function resendVerification() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await actions.resendVerification(email);
      setFeedback("gate.resent");
    } catch (error) {
      setFeedback(authFeedback(error));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await actions.signOut();
      setOpen(false);
    } catch (error) {
      setFeedback(authFeedback(error));
      setOpen(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return <>
    {identity.status === "verified" ? <div className="pic-auth-control-identity">
      <bdi dir="ltr" className="pic-auth-control-email">{identity.email ?? ""}</bdi>
      <button className={UTILITY_CONTROL} type="button" disabled={busy} onClick={() => void signOut()}>
        {message("auth.signOut").text}
      </button>
    </div> : <Dialog.Root open={open} onOpenChange={(nextOpen) => {
      if (busy) return;
      setOpen(nextOpen);
      if (!nextOpen) {
        setPassword("");
        setValidation(false);
      }
    }}>
      <Dialog.Trigger asChild>
        <button type="button" className={UTILITY_CONTROL}>{message("auth.open").text}</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-pic-ink/30" />
        <Dialog.Content className="pic-auth-dialog" aria-describedby={`${id}-description`} lang={locale} dir={direction}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            document.getElementById(`${id}-email`)?.focus();
          }}>
          <Dialog.Title className="pic-auth-dialog-title">{message("auth.title").text}</Dialog.Title>
          <Dialog.Description id={`${id}-description`}>{message("auth.description").text}</Dialog.Description>
          {verificationPending ? <div role="status" className="pic-auth-feedback">
            <p>{message("auth.verificationPending").text}</p>
            <button type="button" className={UTILITY_CONTROL} disabled={busy} onClick={() => void resendVerification()}>
              {message("auth.resend").text}
            </button>
          </div> : <form noValidate onSubmit={(event) => void submit(event)} className="pic-auth-form">
            {mode === "register" ? <>
              <label htmlFor={`${id}-name`}>{message("gate.name").text}</label>
              <input id={`${id}-name`} name="name" autoComplete="name" required value={name}
                aria-invalid={validation} onChange={(event) => setName(event.target.value)} />
            </> : null}
            <label htmlFor={`${id}-email`}>{message("gate.email").text}</label>
            <input id={`${id}-email`} name="email" type="email" autoComplete="email" required value={email}
              dir="ltr" aria-invalid={validation || feedback !== null}
              aria-describedby={validation || feedback !== null ? `${id}-feedback` : undefined}
              onChange={(event) => setEmail(event.target.value)} />
            <label htmlFor={`${id}-password`}>{message("gate.password").text}</label>
            <input id={`${id}-password`} name="password" type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"} required value={password}
              aria-invalid={validation || feedback !== null}
              aria-describedby={validation || feedback !== null ? `${id}-feedback` : undefined}
              onChange={(event) => setPassword(event.target.value)} />
            {validation ? <p id={`${id}-feedback`} role="alert">{message("auth.validation").text}</p> : null}
            {!validation && feedback !== null ? <p id={`${id}-feedback`} role="alert">
              {message(feedback).text}
            </p> : null}
            <button className={UTILITY_CONTROL} type="submit" disabled={busy}>
              {message(mode === "register" ? "auth.register" : "auth.signIn").text}
            </button>
          </form>}
          {!verificationPending ? <button type="button" className={UTILITY_CONTROL} disabled={busy}
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setFeedback(null);
              setPassword("");
              setValidation(false);
            }}>
            {message(mode === "login" ? "auth.registerMode" : "auth.loginMode").text}
          </button> : null}
          <Dialog.Close asChild>
            <button type="button" className={UTILITY_CONTROL} disabled={busy}>{message("gate.close").text}</button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>}
    {feedback !== null && identity.status === "verified" ? <p className="pic-auth-feedback" role="alert">
      {message(feedback).text}
    </p> : null}
  </>;
}
