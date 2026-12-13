import { useEffect, useRef, useState } from "react";
import { AppProviders } from "./app-providers";
import { GuestFlowRouter } from "./guest-flow-router";
import { GuestModeShell } from "./GuestModeShell";
import { CompanionScreen } from "./companion/CompanionScreen";
import { AuthControl } from "./AuthControl";
import { AuthControlSlotContext } from "./auth-control-slot";
import { cleanAuthCallbackUrl, readAuthReturnTarget } from "./auth-callback";
import { verificationReturnFeedback } from "./auth-feedback";
import { useAuthIdentity, useAuthLifecycleReady } from "./session-engine-context";

function AppRoutes() {
  const identity = useAuthIdentity();
  const authReady = useAuthLifecycleReady();
  const [companionRoute, setCompanionRoute] = useState(() => window.location.hash === "#companion");
  const [callbackFeedback] = useState(verificationReturnFeedback);
  const callbackTarget = useRef(readAuthReturnTarget(window.location.search) ??
    (callbackFeedback !== null ? window.location.hash === "#companion" ? "companion" : "main" : null));
  useEffect(() => {
    const updateRoute = () => setCompanionRoute(window.location.hash === "#companion");
    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);
  useEffect(() => {
    const target = callbackTarget.current;
    if (!authReady || identity.status === "checking" || target === null) return;
    window.history.replaceState(window.history.state, "", cleanAuthCallbackUrl(window.location.href, target));
    setCompanionRoute(target === "companion");
    callbackTarget.current = null;
  }, [authReady, identity.status]);

  if (companionRoute) return <CompanionScreen key={identity.status === "checking" ||
    identity.status === "verified" || identity.status === "uncertain" ? "active-identity" : "guest-identity"}
    authControl={<AuthControl target="companion" callbackFeedback={callbackFeedback} />} />;
  return <AuthControlSlotContext.Provider value={<AuthControl target="main" callbackFeedback={callbackFeedback} />}>
      <GuestModeShell>
        <GuestFlowRouter />
      </GuestModeShell>
  </AuthControlSlotContext.Provider>;
}

/** App root: one provider/Auth lifecycle owns both route branches. */
export function App() {
  return <AppProviders><AppRoutes /></AppProviders>;
}
