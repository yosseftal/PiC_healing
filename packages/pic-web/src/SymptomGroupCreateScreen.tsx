import { useEffect, type ReactNode } from "react";
import { useGroupEngineState, useQuestionnaire } from "./group-engine-context";
import { SymptomAddStep } from "./SymptomAddStep";
import { useQuestionnaireNavigation } from "./questionnaire-navigation-context";

export function SymptomGroupCreateScreen(): ReactNode {
  const { activeGroupId } = useGroupEngineState();
  const questionnaire = useQuestionnaire();
  const { actions } = questionnaire;
  const { state } = useQuestionnaireNavigation();
  useEffect(() => {
    if (activeGroupId && state.location === "create-group" && !questionnaire.state.revising)
      void actions.beginEdit("rating");
    else void actions.load();
  }, [activeGroupId, actions, state.location, questionnaire.state.revising]);
  return <section data-testid="guest-flow-create-group"><SymptomAddStep /></section>;
}
