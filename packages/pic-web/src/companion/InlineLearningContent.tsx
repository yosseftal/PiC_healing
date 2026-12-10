import { useState, type ReactNode, type SyntheticEvent } from "react";
import emotionsRange from "./assets/emotions_range.png";
import fpApple from "./assets/fp_apple.jpg";
import fpArrow from "./assets/fp_arrow.png";
import fpChild from "./assets/fp_child.jpg";
import fpMeeting from "./assets/fp_meeting.jpg";
import fpMirror from "./assets/fp_mirror.jpg";
import fpSteps from "./assets/fp_steps.png";
import fpTorus from "./assets/fp_torus.jpg";
import fpTriangle from "./assets/fp_triangle.png";
import fpUnion from "./assets/fp_union.jpg";
import merkava from "./assets/merkava.jpg";

export interface ApprovedLearningImage {
  src: string;
  alt: string;
}

/** Fixed token-to-static-asset allowlist. Never construct asset URLs from model output. */
const approvedImage = (src: string, alt: string): Readonly<ApprovedLearningImage> => Object.freeze({ src, alt });

export const APPROVED_INLINE_IMAGES: Readonly<Record<string, Readonly<ApprovedLearningImage>>> = Object.freeze({
  "מרכבה": approvedImage(merkava, "המרכבה: הבית האנרגטי של הגוף"),
  "משולש": approvedImage(fpTriangle, "משולש אמא, אבא, ילד"),
  "מראה": approvedImage(fpMirror, "ג' וז': הגבר כמראה שמשקפת תמונה מנוגדת"),
  "מפגש": approvedImage(fpMeeting, "ג' וז' נפגשים מתוך הבנה, והחיצים מראים את התנועה"),
  "זוג-תפוח": approvedImage(fpUnion, "בני הזוג יוצרים יחד צורה אחת של תפוח"),
  "תפוח": approvedImage(fpApple, "התפוח: סמל של זרימה, הבנה, שגשוג והרמוניה"),
  "חץ": approvedImage(fpArrow, "קו המחשבה: מנקודה ג' אל המטרה A"),
  "צעדים": approvedImage(fpSteps, "התקדמות בצעדים של 1 ו-0 בדרך אל המטרה A"),
  "טורוס": approvedImage(fpTorus, "זרימת האנרגיה של התפוח"),
  "ילד": approvedImage(fpChild, "קו המחשבה של הילד אל המטרה שלו"),
  "מנעד-רגשות": approvedImage(emotionsRange,
    "מנעד הרגשות, על פי מפת התודעה של דייוויד ר. הוקינס"),
});

function ApprovedImage(props: { image: ApprovedLearningImage }) {
  const [failed, setFailed] = useState(false);
  const onError = (_event: SyntheticEvent<HTMLImageElement>) => setFailed(true);
  if (failed) return <span className="companion-image-fallback">{props.image.alt}</span>;
  return <img className="companion-inline-image" src={props.image.src} alt={props.image.alt}
    loading="lazy" decoding="async" onError={onError} />;
}

/** Parse the approved Hebrew image token without interpreting any provider output as HTML. */
export function InlineLearningContent(props: { text: string }): ReactNode {
  const token = /\[\[תמונה:\s*([^\]]+?)\s*\]\]/g;
  const parts: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = token.exec(props.text)) !== null) {
    const fullToken = match[0];
    const name = match[1]?.trim() ?? "";
    const image = Object.prototype.hasOwnProperty.call(APPROVED_INLINE_IMAGES, name)
      ? APPROVED_INLINE_IMAGES[name] : undefined;
    if (match.index > cursor) parts.push(props.text.slice(cursor, match.index));
    if (image === undefined) parts.push(fullToken);
    else parts.push(<ApprovedImage key={`${match.index}-${name}`} image={image} />);
    cursor = match.index + fullToken.length;
  }
  if (cursor < props.text.length) parts.push(props.text.slice(cursor));
  return <>{parts}</>;
}
