import { InquiryUtilitiesProvider } from "./inquiry-utilities-context";
/**
 * App-level provider nesting (Ticket 08-03): Session → Group → Player. `App.tsx` wraps its tree with this
 * component only — routing and screen shells remain in downstream tickets.
 */
import type { ReactNode } from "react";
import { CatalogProvider } from "./catalog-context";
import { GroupEngineProvider } from "./group-engine-context";
import { PlayerEngineProvider } from "./player-engine-context";
import { SessionEngineProvider } from "./session-engine-context";
import { TreatmentContentProvider } from "./treatment-content-context";
import { LocaleProvider } from "./i18n/locale-provider";
import { EducationPresentationProvider } from "./education-presentation-context";
import { AuthPromptProvider } from "./auth-prompt-context";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthPromptProvider><LocaleProvider>
      <EducationPresentationProvider>
        <InquiryUtilitiesProvider>
          <SessionEngineProvider>
            <CatalogProvider>
              <TreatmentContentProvider>
                <GroupEngineProvider>
                  <PlayerEngineProvider>{children}</PlayerEngineProvider>
                </GroupEngineProvider>
              </TreatmentContentProvider>
            </CatalogProvider>
          </SessionEngineProvider>
        </InquiryUtilitiesProvider>
      </EducationPresentationProvider>
    </LocaleProvider></AuthPromptProvider>
  );
}
