import { describe, expect, it } from "vitest";
import { KnowledgeIndex, parseKnowledgeBundle } from "./knowledge";
import { buildPrompt, stableSystem, withTransientFocusReminder } from "./prompt";
import type { ModelTurn } from "./model-provider";

const index = new KnowledgeIndex(parseKnowledgeBundle({ v: "test", instructions: "approved PIC guidance",
  always: [], treatments: [], chunks: [] }));

function lastUserText(turns: ModelTurn[]): string {
  for (let index = turns.length - 1; index >= 0; index--) {
    const turn = turns[index];
    if (turn?.role === "user") return turn.text;
  }
  return "";
}

describe("Companion sovereignty prompt", () => {
  it("adds the conversation reminder transiently when the previous reply is not in a process", () => {
    const turns: ModelTurn[] = [
      { role: "assistant", text: "אני כאן איתך." },
      { role: "user", text: "אני מרגיש/ה מוצף/ת." },
    ];
    const dispatched = withTransientFocusReminder(turns);
    expect(lastUserText(dispatched)).toContain("נוכחות לפני תהליך");
    expect(lastUserText(dispatched)).toContain("הדהדי את הרגש");
    expect(lastUserText(dispatched)).not.toContain("את מובילה טיפול או בדיקה");
    expect(turns.at(-1)).toEqual({ role: "user", text: "אני מרגיש/ה מוצף/ת." });
  });

  it("adds the process reminder after a muscle-testing reply", () => {
    const turns: ModelTurn[] = [
      { role: "assistant", text: "האם נבדוק את זה במבחן שרירים?" },
      { role: "user", text: "כן." },
    ];
    const dispatched = withTransientFocusReminder(turns);
    expect(lastUserText(dispatched)).toContain("את מובילה טיפול או בדיקה");
    expect(lastUserText(dispatched)).toContain("רק הצעד הנוכחי ושאלה אחת");
    expect(lastUserText(dispatched)).not.toContain("נוכחות לפני תהליך");
  });

  it("includes only the latest seven daily journal entries in model context", () => {
    const journal = Array.from({ length: 10 }, (_, day) => ({ id: `day-${day}`, date: `2026-12-${String(day + 1).padStart(2, "0")}`,
      text: `journal-${day}`, updated_at: "2026-12-08T00:00:00.000Z" }));
    const prompt = buildPrompt({ index, history: [{ role: "user", content: "שלום", createdAt: 1 }],
      memory: { decisions: [], preferences: [], dated_ratings: [], agreements: [], practices: [], journal },
      activeTreatmentName: null, now: 1 });
    const memoryContext = prompt.system[1]?.text ?? "";
    expect(memoryContext).toContain("journal-9");
    expect(memoryContext).toContain("journal-3");
    expect(memoryContext).not.toContain("journal-2");
  });

  it("allows approved PIC testing while keeping medical diagnosis and PIC records outside the model's authority", () => {
    const text = stableSystem(index).text;
    expect(text).toMatch(/הנחי באופן פעיל במבחני שרירים מאושרים/);
    expect(text).toMatch(/בירור גורם לפי PIC ובבחירת טיפול לפי PIC/);
    expect(text).toMatch(/אין לבצע אבחנה רפואית/);
    expect(text).toMatch(/אל תבחרי או תשמרי תשובת NEMAR/);
    expect(text).toMatch(/לא להמציא פרוטוקול/);
  });

  it("holds one-step Atomic Focus, accepts user corrections, and never gates stop, skip or Finish Anyway", () => {
    const text = stableSystem(index).text;
    expect(text).toMatch(/לכל היותר צעד אחד/);
    expect(text).toMatch(/שאלת בדיקה אחת לכל היותר/);
    expect(text).toMatch(/קבלי את התיקון כקובע/);
    expect(text).toContain("אל תפרשי או תבחרי תוצאת בדיקה.");
    expect(text).toContain("[Finish Anyway]");
    expect(text).toMatch(/תשובה שלילית לא חוסמת/);
    expect(text).toMatch(/'בהטמעה'/);
    expect(text).toMatch(/'הסתיים בהצלחה מלאה'/);
  });

  it("prioritizes empathetic containment and reserves crisis referrals for active risk", () => {
    const text = stableSystem(index).text;
    expect(text).toContain("בעת מצוקה רגשית התחילי בהכרה אמפתית ובהכלה.");
    expect(text).toContain("רק כשזוהה סיכון פעיל ומיידי");
    expect(text).toContain("אל תפני כברירת מחדל במצוקה שאינה מצב סיכון פעיל.");
  });
});
