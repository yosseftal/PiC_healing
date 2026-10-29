import { useLocale } from "./i18n/locale-provider";
import { resolveEducationMessage } from "./education-messages";
import type { WelcomeEducationCopy } from "./education-content";
import { FrameAction } from "./action-layout/FrameActions";
import { TherapeuticContentCard } from "./therapeutic-frame/TherapeuticFrame";
import { TherapeuticFrame } from "./therapeutic-frame/TherapeuticFrame";

export type WelcomeScreenProps = {
  content: WelcomeEducationCopy;
  onStartQuestionnaire: () => void;
  onLearnMethod: () => void;
};

export function WelcomeScreen({ content, onStartQuestionnaire, onLearnMethod }: WelcomeScreenProps) {
  const { locale } = useLocale();
  const message = (key: "welcomeTitle" | "welcomeStage" | "welcomeStart" | "welcomeLearn") =>
    resolveEducationMessage(locale, key).text;
  return <div className="h-full min-h-0" data-testid="welcome-screen">
    <TherapeuticFrame title={message("welcomeTitle")} stageLabel={message("welcomeStage")}
      primaryAction={<FrameAction data-testid="welcome-start" onClick={onStartQuestionnaire}>
        {message("welcomeStart")}</FrameAction>}
      secondaryAction={<FrameAction intent="secondary" data-testid="welcome-learn" onClick={onLearnMethod}>
        {message("welcomeLearn")}</FrameAction>}>
      <TherapeuticContentCard aria-label={message("welcomeTitle")}>
        <div className="grid gap-4">
          {[content.purpose, content.background].map((paragraph) => <section key={paragraph.provenance.sourceUrl + paragraph.text}
            lang={paragraph.locale} dir={paragraph.locale === "he" ? "rtl" : "ltr"}>
            <p>{paragraph.text}</p>
            <p className="break-all text-sm" dir="ltr">
              {paragraph.provenance.sourceLabel}: {paragraph.provenance.sourceUrl}
            </p>
          </section>)}
        </div>
      </TherapeuticContentCard>
    </TherapeuticFrame>
  </div>;
}
