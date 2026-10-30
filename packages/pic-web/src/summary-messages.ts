import { createMessageResolver, isolatedMessageText, type MessageDictionaries } from "./i18n/messages";

export const summaryDefinitions = {
  unavailable: { params: [] },
  intensity: { params: ["intensity", "maximum"] },
  view: { params: [] },
  manual: { params: [] },
  polarity: { params: [] },
  negative: { params: [] },
  positive: { params: [] },
  unrated: { params: [] },
  rerate: { params: [] },
  save: { params: [] },
  cancel: { params: [] },
  pending: { params: [] },
  choose: { params: [] },
  retryRead: { params: [] },
  retryRefresh: { params: [] },
  confirmed: { params: [] },
  topicContext: { params: ["topic", "position"] },
  unnamed: { params: [] },
  range: { params: [] },
} as const;

export const summaryDictionaries: MessageDictionaries<typeof summaryDefinitions> = {
  en: {
    unavailable: "This information is currently unavailable.", intensity: "Intensity {intensity}/{maximum}",
    view: "Summary view", manual: "Manual priority", polarity: "By polarity",
    negative: "Negative", positive: "Positive", unrated: "Unrated", rerate: "Rate this topic again",
    save: "Save current rating", cancel: "Return to summary", pending: "Your current rating is retained. Try saving again.",
    choose: "Choose current intensity",
    retryRead: "Retry summary read", retryRefresh: "Refresh summary",
    confirmed: "Your rating is saved. Refresh the summary to continue.",
    topicContext: "{topic} (priority {position})", unnamed: "Unnamed topic",
    range: "Current intensity range: 0–10.",
  },
  he: {
    unavailable: "המידע אינו זמין כרגע.", intensity: "עוצמה {intensity}/{maximum}",
    view: "תצוגת הרשימה", manual: "סדר עדיפות ידני", polarity: "לפי קוטביות",
    negative: "שלילית", positive: "חיובית", unrated: "ללא דירוג", rerate: "דירוג הנושא מחדש",
    save: "שמירת הדירוג הנוכחי", cancel: "חזרה לסיכום", pending: "הדירוג הנוכחי שמור כאן. אפשר לנסות לשמור שוב.",
    choose: "בחירת העוצמה הנוכחית",
    retryRead: "ניסיון נוסף לקריאת הסיכום", retryRefresh: "רענון הסיכום",
    confirmed: "הדירוג נשמר. אפשר לרענן את הסיכום כדי להמשיך.",
    topicContext: "{topic} (סדר עדיפות {position})", unnamed: "נושא ללא שם",
    range: "טווח העוצמה הנוכחית: 0–10.",
  },
};

export const summaryMessage = createMessageResolver(summaryDefinitions, summaryDictionaries, "unavailable");

/** Position is presentation context; stable topic IDs remain navigation identities. */
export function topicActionName(locale: "he" | "en", action: string, topic: string, position: number): string {
  return `${action}: ${isolatedMessageText(summaryMessage(locale, "topicContext", {
    topic: topic.trim() || summaryMessage(locale, "unnamed").text, position,
  }))}`;
}
