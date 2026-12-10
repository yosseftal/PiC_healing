import { useEffect, useState } from "react";
import { AppProviders } from "./app-providers";
import { GuestFlowRouter } from "./guest-flow-router";
import { GuestModeShell } from "./GuestModeShell";
import { CompanionScreen } from "./companion/CompanionScreen";

/** App root (Ticket 08-04): providers → guest shell → engine-derived flow router. */
export function App() {
  const [companionRoute, setCompanionRoute] = useState(() => window.location.hash === "#companion");
  useEffect(() => {
    const updateRoute = () => setCompanionRoute(window.location.hash === "#companion");
    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);
  if (companionRoute) return <CompanionScreen />;
  return (
    <AppProviders>
      <GuestModeShell>
        <GuestFlowRouter />
      </GuestModeShell>
    </AppProviders>
  );
}
