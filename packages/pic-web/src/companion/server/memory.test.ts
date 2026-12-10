import { describe, expect, it } from "vitest";
import { boundHistoryExcerpts, EMPTY_MEMORY, parseMemoryPatch, parseStoredMemory } from "./memory";

describe("Companion structured memory helpers", () => {
  it("accepts only bounded, explicit structured entries and stamps trusted metadata", () => {
    const now = Date.parse("2026-12-08T10:00:00Z");
    const patch = parseMemoryPatch(JSON.stringify({
      decisions: [{ text: "נבדק במבחן שרירים", updated_at: "model-controlled" }, { text: "" }],
      dated_ratings: [{ topic: "שינה", scale: "סימפטום", value: 4, rated_at: "2026-12-08" }],
      practices: [{ name: "Grounding", practice: "תרגול", status: "בהטמעה" }],
      journal: [{ date: "2026-12-08", text: "יום שקט" }],
    }), now);

    expect(patch.decisions).toHaveLength(1);
    expect(patch.decisions?.[0]).toMatchObject({ text: "נבדק במבחן שרירים", source: "conversation",
      updated_at: "2026-12-08T10:00:00.000Z" });
    expect(patch.dated_ratings?.[0]).toMatchObject({ topic: "שינה", value: 4, rated_at: "2026-12-08" });
    expect(patch.practices?.[0]).toMatchObject({ name: "Grounding", status: "בהטמעה" });
    expect(patch.journal?.[0]).toMatchObject({ date: "2026-12-08", text: "יום שקט" });
  });

  it("ignores invalid model output and safely defaults a missing memory document", () => {
    expect(parseMemoryPatch("not JSON", 1)).toEqual({});
    expect(parseStoredMemory(null)).toEqual(EMPTY_MEMORY);
  });

  it("reuses entry identity for an update and does not trust a fabricated identity", () => {
    const existing = { ...EMPTY_MEMORY, preferences: [{ id: "pref-1", text: "בקצב איטי",
      updated_at: "2026-12-01T00:00:00.000Z", source: "conversation" }] };
    const patch = parseMemoryPatch(JSON.stringify({ preferences: [
      { id: "invented-id", text: "בקצב איטי" },
      { id: "pref-1", text: "בקצב מדוד" },
    ] }), Date.parse("2026-12-08T10:00:00Z"), existing);
    expect(patch.preferences).toHaveLength(2);
    expect(patch.preferences?.map((entry) => entry.id)).toEqual(["pref-1", "pref-1"]);
  });

  it("returns at most three excerpts within the conservative 500-token fallback budget", () => {
    const rows = Array.from({ length: 8 }, (_, index) => ({ conversation_id: `c${index}`, title: "עברית",
      role: "user" as const, excerpt: "פרט מהשיחה ".repeat(300), created_at: "2026-12-08T10:00:00Z" }));
    const result = boundHistoryExcerpts(rows);
    expect(result.split("\n")).toHaveLength(3);
    expect(Math.ceil(Array.from(result).length * 0.9)).toBeLessThanOrEqual(500);
  });
});
