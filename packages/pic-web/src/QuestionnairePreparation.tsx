import { useLocale } from "./i18n/locale-provider";
import { LocalizedMessage } from "./i18n/localized-message";
import { useQuestionnaireNavigation } from "./questionnaire-navigation-context";

import { TherapeuticContentCard } from "./therapeutic-frame/TherapeuticFrame";
import { TherapeuticScreenFrame } from "./therapeutic-frame/TherapeuticScreenFrame";

export function QuestionnairePreparation() {
  const { message } = useLocale();
  const { actions, state } = useQuestionnaireNavigation();
  return <section data-testid="questionnaire-preparation">
    <TherapeuticScreenFrame allowInquiryReset questionnaireLocation="preparation"
      navigationLabel={message("navigation.return").text}
      questionnaireBack={() => { void actions.go(state.returnLocation, "backward"); }}
      title={message("group.title").text} stageLabel={message("group.stage").text}>
        <TherapeuticContentCard aria-label={message("questionnaire.preparationTitle").text}>
          <h2>{message("questionnaire.preparationTitle").text}</h2>
          <p><LocalizedMessage message={message("questionnaire.preparationList")} /></p>
          <p><LocalizedMessage message={message("questionnaire.preparationPriority")} /></p>
          <p><LocalizedMessage message={message("questionnaire.preparationRating")} /></p>
        </TherapeuticContentCard>
    </TherapeuticScreenFrame>
  </section>;
}
