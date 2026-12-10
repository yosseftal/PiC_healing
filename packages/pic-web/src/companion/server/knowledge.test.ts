import { describe, expect, it, vi } from "vitest";
import { clearKnowledgeCacheForTest, KnowledgeIndex, loadKnowledgeIndex, parseKnowledgeBundle } from "./knowledge";
import { buildPrompt } from "./prompt";

const fixture = {
  v: "test",
  instructions: "PIC instructions",
  always: [],
  treatments: ["Grounding Through the Feet", "Grounding Through Breath"],
  treatment_aliases: { "Grounding Through the Feet": ["קרקוע דרך כפות הרגליים"] },
  chunks: [
    { f: "treatments.json", h: "Treatments > Grounding Through the Feet", t: "Approved feet grounding steps." },
    { f: "treatments.json", h: "Treatments > Grounding Through the Feet > Step 2", t: "Continue with the approved second step." },
    { f: "treatments.json", h: "Treatments > Grounding Through Breath", t: "Approved breath grounding steps." },
  ],
};

describe("Companion approved treatment knowledge", () => {
  it("returns exact approved text for canonical, Hebrew alias, and fuzzy names", () => {
    const index = new KnowledgeIndex(parseKnowledgeBundle(fixture));
    for (const query of ["Grounding Through the Feet", "קרקוע", "Grounding Through Feet"]) {
      expect(index.getTreatment(query)).toEqual({ kind: "match", name: "Grounding Through the Feet",
        text: "[treatments.json | Treatments > Grounding Through the Feet]\nApproved feet grounding steps.\n\n" +
          "[treatments.json | Treatments > Grounding Through the Feet > Step 2]\nContinue with the approved second step." });
    }
  });

  it("returns clarification candidates for close ambiguous matches and no match for unrelated text", () => {
    const index = new KnowledgeIndex(parseKnowledgeBundle(fixture));
    expect(index.getTreatment("Grounding Through").kind).toBe("ambiguous");
    expect(index.getTreatment("unrelated topic").kind).toBe("not_found");
  });

  it("inserts the complete approved active treatment into model context", () => {
    const index = new KnowledgeIndex(parseKnowledgeBundle(fixture));
    const prompt = buildPrompt({ index, history: [{ role: "user", content: "continue", createdAt: 1 }],
      activeTreatmentName: "קרקוע", now: 1 });
    expect(prompt.system[1]?.text).toContain("Approved feet grounding steps.");
    expect(prompt.system[1]?.text).toContain("Continue with the approved second step.");
  });

  it("loads from private Storage and refreshes after ten minutes", async () => {
    clearKnowledgeCacheForTest();
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(fixture), { status: 200 }));
    const source = { supabaseUrl: "https://example.supabase.co", serviceRoleKey: "server-only",
      bucket: "companion-knowledge", object: "knowledge.json", fetchImpl: fetchImpl as typeof fetch };
    await loadKnowledgeIndex(source, 1000);
    await loadKnowledgeIndex(source, 1000 + 599_999);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    await loadKnowledgeIndex(source, 1000 + 600_000);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const request = fetchImpl.mock.calls[0]?.[0];
    expect(request).toContain("/storage/v1/object/companion-knowledge/knowledge.json");
    const init = fetchImpl.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer server-only");
    clearKnowledgeCacheForTest();
  });
});
