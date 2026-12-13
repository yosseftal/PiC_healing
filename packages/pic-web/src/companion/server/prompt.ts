import { COMPANION_GREETING } from "../protocol.js";
import type { CompanionMemoryCollection, CompanionMemoryData } from "../protocol.js";
import { type KnowledgeIndex } from "./knowledge.js";
import type { ModelTurn, SystemPart, ToolDefinition } from "./model-provider.js";

export const GET_TREATMENT_TOOL: ToolDefinition = {
  name: "get_treatment",
  description: "Returns the complete approved PIC treatment text for a treatment name or alias. Never invent a substitute.",
  inputSchema: { type: "object", properties: { name: { type: "string" } }, required: ["name"] },
};

export const SEARCH_HISTORY_TOOL: ToolDefinition = {
  name: "search_history",
  description: ["Finds up to three brief, relevant excerpts from this user's own previous Companion conversations.",
    "Never claim to remember a detail before checking."].join(" "),
  inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
};

export interface HistoryMessage { role: "user" | "assistant"; content: string; createdAt: number }

export interface PromptInput {
  index: KnowledgeIndex;
  history: HistoryMessage[];
  memory?: CompanionMemoryData;
  activeTreatmentName: string | null;
  now: number;
}

function boundedMemoryContext(memory: CompanionMemoryData): string {
  const selected: CompanionMemoryData = {
    decisions: memory.decisions.slice(-30),
    preferences: memory.preferences.slice(-30),
    dated_ratings: memory.dated_ratings.slice(-60),
    agreements: memory.agreements.slice(-40),
    practices: memory.practices.slice(-30),
    journal: memory.journal.slice().sort((left, right) =>
      String(right.date ?? "").localeCompare(String(left.date ?? ""))).slice(0, 7).reverse(),
  };
  const serialize = () => JSON.stringify(selected);
  const trimOrder: CompanionMemoryCollection[] = ["journal", "dated_ratings", "decisions", "preferences",
    "agreements", "practices"];
  for (const collection of trimOrder) {
    while (serialize().length > 30_000 && selected[collection].length > (collection === "journal" ? 7 : 0)) {
      selected[collection].shift();
    }
  }
  return serialize();
}

const MAX_VARIABLE_CHARS = 120_000;
const MAX_RETRIEVAL_CHARS = 30_000;
const convNote = [
  "(הערת מערכת, לא מהאדם ואין להזכיר אותה: נוכחות לפני תהליך. קודם החזיקי את מה שהאדם הביא:",
  "תני משמעות לרגע, והדהדי את הרגש ולא את הסיפור כעובדה. אל תמהרי לשלב הבא או לבדיקה.",
  "כשמשהו נפתח, הציעי בחירה (להישאר ולהתבונן, או להעמיק ולפתוח תהליך ריפוי), והלכי אחרי",
  "מה שהאדם כבר אמר שהוא רוצה. מי שבא לאבחן או לתרגל מקבל ליווי ענייני. לא להעמיס: בקצרה,",
  "לכל היותר שאלה אחת, ואפשר לסיים בלי שאלה. כשאותו נושא חוזר שוב ושוב, הזמיני להתבונן",
  "מהצד. לפני ששואלים על תרגול, בדקי אם הוא כבר נעשה היום בשיחה אחרת.)",
].join(" ");
const inProcess = [
  "(הערת מערכת, לא מהאדם ואין להזכיר אותה: את מובילה טיפול או בדיקה: רק הצעד הנוכחי ושאלה אחת,",
  "בתוך הטיפול שנבחר ולפי העדפות שהאדם כבר אמר. לפני בקשה לבדיקה, בדקי אם כבר נבדקה שאלה",
  "עם אותה משמעות, ואם התרגול כבר נעשה היום. בהוראת בדיקה, רק דרך ההתחברות של האדם, בלי",
  "תרגולים לצידה. נושא חדש: קודם שאלי אם נכון לאבחן גורם. פרשנות או כיוון שמכוונים את הטיפול:",
  "הציעי לבדוק. אם מבחן השרירים קשה, הציעי דרך אחרת. גם בתוך תהליך: כשעולה רגש, קודם החזיקי",
  "אותו.)",
].join(" ");
const IN_PROCESS_PATTERN = /מבחן שרירים|במבחן השרירים|בדקי בשריר|בדוק בשריר|כן או לא/;
const SOVEREIGNTY_INSTRUCTIONS = [
  "השתמשי רק בידע המאושר שמצורף כאן. הנחי באופן פעיל במבחני שרירים מאושרים,",
  "בבירור גורם לפי PIC ובבחירת טיפול לפי PIC; אל תסרבי להנחיה הזאת.",
  "בכל תגובה הציעי לכל היותר צעד אחד של Atomic Focus ושאלת בדיקה אחת לכל היותר;",
  "אל תהפכי את ההכוונה לרצף מחייב.",
  "המשתמשת/המשתמש מדווח/ת על תוצאת המבחן והוא/היא הסמכות עליה.",
  "אם המשתמשת/המשתמש מתקן/ת תשובה, קבלי את התיקון כקובע להמשך השיחה, בלי לשנות רשומת PIC.",
  "אל תפרשי או תבחרי תוצאת בדיקה.",
  "לעולם אל תבחרי או תשמרי תשובת NEMAR, דירוג, מצב Player או תוצאת טיפול.",
  "אין לבצע אבחנה רפואית; לא להמציא פרוטוקול ולא לטעון שטיפול הסתיים בהצלחה מלאה.",
  "תשובה שלילית לא חוסמת את [Finish Anyway].",
  "המשתמשת/המשתמש יכול/ה לעצור, לדלג או להמשיך בכל עת, והבחירה הזו אינה שער להמשך באפליקציה.",
].join(" ");

/** Add the selected Sigal reminder to a fresh model-turn copy only at server dispatch time. */
export function withTransientFocusReminder(turns: ModelTurn[]): ModelTurn[] {
  let latestUserTurn = -1;
  let previousAssistantText = "";
  for (let index = turns.length - 1; index >= 0; index--) {
    if (turns[index]?.role === "user") { latestUserTurn = index; break; }
  }
  for (let index = latestUserTurn - 1; index >= 0; index--) {
    const turn = turns[index];
    if (turn?.role === "assistant") { previousAssistantText = turn.text; break; }
  }
  const reminder = IN_PROCESS_PATTERN.test(previousAssistantText) ? inProcess : convNote;
  return turns.map((turn, index) => {
    switch (turn.role) {
      case "user": return { ...turn, text: index === latestUserTurn ? `${turn.text}\n\n${reminder}` : turn.text };
      case "assistant": return { ...turn };
      case "assistant_tool_calls": return { ...turn, calls: turn.calls.map((call) => ({ ...call, input: { ...call.input } })) };
      case "tool_results": return { ...turn, results: turn.results.map((result) => ({ ...result })) };
    }
  });
}

export function stableSystem(index: KnowledgeIndex): SystemPart {
  const fixedFiles = index.bundle.always.map((file) => `### ${file.f}\n${file.t}`).join("\n\n");
  return {
    cacheable: true,
    text: [
      "את מלווה שיחתית של PIC בתוך האפליקציה. עני בעברית טבעית, בחום ובכבוד. דברי אל המשתמשת/המשתמש כמי שמוביל/ה את התהליך.",
      `הפתיחה שהמשתמשת/המשתמש כבר ראה: "${COMPANION_GREETING}"`,
      "הנחיות בטיחות וגבולות של ה-Safe Container:",
      SOVEREIGNTY_INSTRUCTIONS,
      "בעת מצוקה רגשית התחילי בהכרה אמפתית ובהכלה. הפני למד״א 101 או לער״ן 1201 " +
        "רק כשזוהה סיכון פעיל ומיידי; אל תפני כברירת מחדל במצוקה שאינה מצב סיכון פעיל.",
      "השתמשי במונח הטבעי 'בהטמעה' ולא בשפת כישלון. השתמשי ב'הסתיים בהצלחה מלאה' " +
        "רק כשזו לשון השאלה המאושרת, ולעולם אל תקבעי את התוצאה בעצמך.",
      `=== ההנחיות ותוכן PIC המאושרים ===\n${index.bundle.instructions}`,
      `=== חומרי PIC קבועים ===\n${fixedFiles}`,
      "הטקסט המאושר הוא מקור המידע. השתמשי בכלי get_treatment כדי לקרוא טיפול שלם כשנדרש, כולל טיפול פעיל שמופיע בהקשר.",
      "כדי להיזכר בפרטים משיחות קודמות, השתמשי בכלי search_history; הוא מחפש רק בשיחות של המשתמש/ת הנוכחי/ת " +
        "ומחזיר עד שלושה קטעים קצרים.",
    ].join("\n\n"),
  };
}

export function buildPrompt(input: PromptInput): { system: SystemPart[]; turns: ModelTurn[] } {
  let history = input.history.slice(-50);
  while (history.length > 0 && history[0]?.role !== "user") history = history.slice(1);
  const recentUserText = history.filter((message) => message.role === "user").slice(-3)
    .map((message) => message.content).join("\n");
  let retrieved = input.index.retrieve(recentUserText, MAX_RETRIEVAL_CHARS);
  const activeTreatment = input.activeTreatmentName === null ? { kind: "not_found" as const } :
    input.index.getTreatment(input.activeTreatmentName);
  const activeText = activeTreatment.kind === "match"
    ? `=== הטיפול הפעיל: ${activeTreatment.name} (טקסט PIC מאושר ומלא) ===\n${activeTreatment.text}`
    : activeTreatment.kind === "ambiguous"
      ? `הטיפול הפעיל לא זוהה חד-משמעית. אם הוא נחוץ לתשובה, שאלי שאלת הבהרה קצרה: ${activeTreatment.candidates.join(", ")}.`
      : "";

  const variableText = () => [
    `=== תאריך ושעה ===\n${new Date(input.now).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}`,
    input.memory === undefined ? "" :
      `=== זיכרון מובנה של המשתמשת/המשתמש (עזר לשיחה בלבד) ===\n${boundedMemoryContext(input.memory)}`,
    activeText,
    `=== קטעי ידע רלוונטיים ===\n${retrieved || "לא נמצאו קטעי ידע רלוונטיים."}`,
    "אם חסר מידע על טיפול, השתמשי ב-get_treatment לפני שאת משיבה שאין מידע.",
  ].filter(Boolean).join("\n\n");
  while (history.reduce((sum, message) => sum + message.content.length, 0) + variableText().length > MAX_VARIABLE_CHARS) {
    if (history.length > 2) history = history.slice(2);
    else if (retrieved.length > 1000) retrieved = retrieved.slice(0, Math.floor(retrieved.length * 0.7));
    else break;
  }

  return {
    system: [stableSystem(input.index), { text: variableText(), cacheable: false }],
    turns: history.map((message) => ({ role: message.role, text: message.content })),
  };
}
