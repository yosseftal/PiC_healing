import { describe, expect, it, vi } from "vitest";
import { EMPTY_MEMORY } from "./memory";
import { createSupabaseMemoryImportAdapter, ImportError, runTesterMemoryImport,
  type MemoryImportAdapter } from "./tester-memory-import";
import type { CompanionMemoryData } from "../protocol";

const identity = { id: "11111111-1111-4111-8111-111111111111", email: "pilot@example.test" };
const makeExport = (text: string, updatedAt = "2026-01-01T00:00:00.000Z", id = "decision-1") => ({
  schema_version: 1,
  owner_email: identity.email,
  memory_data: {
    decisions: [{ id, text, date: "2026-01-01", updated_at: updatedAt }],
    preferences: [], dated_ratings: [], agreements: [], practices: [], journal: [],
  },
});

function adapter(seed: CompanionMemoryData = EMPTY_MEMORY) {
  let memory = structuredClone(seed);
  const mergeMemory = vi.fn(async (patch: Partial<CompanionMemoryData>) => {
    memory = mergeLocal(memory, patch);
  });
  const value: MemoryImportAdapter = {
    verifyIdentity: vi.fn(async () => identity),
    readMemory: vi.fn(async () => structuredClone(memory)),
    mergeMemory,
  };
  return { value, mergeMemory, getMemory: () => memory };
}

function mergeLocal(current: CompanionMemoryData, patch: Partial<CompanionMemoryData>): CompanionMemoryData {
  const result = structuredClone(current);
  for (const collection of Object.keys(patch) as (keyof CompanionMemoryData)[]) {
    for (const row of patch[collection] ?? []) {
      const index = result[collection].findIndex((existing) => existing.id === row.id);
      if (index < 0) result[collection].push(row);
      else if (Date.parse(row.updated_at) > Date.parse(result[collection][index]!.updated_at)) {
        result[collection][index] = { ...result[collection][index]!, ...row };
      }
    }
  }
  return result;
}

describe("tester memory import", () => {
  it("rejects malformed exports before reading or writing memory", async () => {
    const db = adapter();
    await expect(runTesterMemoryImport({ mode: "dry-run", rawExport: { schema_version: 2 }, adapter: db.value }))
      .rejects.toMatchObject({ code: "invalid_export" });
    expect(db.value.readMemory).not.toHaveBeenCalled();
    expect(db.mergeMemory).not.toHaveBeenCalled();
  });

  it("keeps decisions, preferences, dated ratings, agreements, practices, and journal distinct", async () => {
    const exportData = {
      schema_version: 1,
      owner_email: identity.email,
      memory_data: {
        decisions: [{ id: "d1", text: "בחירה", date: "2026-12-01", updated_at: "2026-12-01T00:00:00Z" }],
        preferences: [{ id: "p1", text: "בקצב שלי", date: "2026-12-02", updated_at: "2026-12-02T00:00:00Z" }],
        dated_ratings: [{ id: "r1", topic: "מיקוד", scale: "1-10", value: 4,
          rated_at: "2026-12-03", updated_at: "2026-12-03T00:00:00Z" }],
        agreements: [{ id: "a1", text: "לשאול לפני הצעה", date: "2026-12-04", updated_at: "2026-12-04T00:00:00Z" }],
        practices: [{ id: "pr1", name: "קרקוע", start: "2026-12-05", status: "בהטמעה",
          updated_at: "2026-12-05T00:00:00Z" }],
        journal: [{ id: "j1", date: "2026-12-06", text: "הערה יומית", updated_at: "2026-12-06T00:00:00Z" }],
      },
    };
    const result = await runTesterMemoryImport({ mode: "dry-run", rawExport: exportData, adapter: adapter().value,
      now: Date.parse("2026-12-09T00:00:00Z") });

    expect(Object.keys(result.preview.patch).sort()).toEqual([
      "agreements", "dated_ratings", "decisions", "journal", "practices", "preferences",
    ]);
    expect(result.preview.mergedMemory.decisions[0]?.date).toBe("2026-12-01");
    expect(result.preview.mergedMemory.dated_ratings[0]?.rated_at).toBe("2026-12-03");
    expect(result.preview.mergedMemory.journal[0]?.text).toBe("הערה יומית");
  });

  it("fails closed when the export identity does not match the JWT identity", async () => {
    const db = adapter();
    await expect(runTesterMemoryImport({ mode: "dry-run", rawExport: { ...makeExport("פרטי"),
      owner_email: "other@example.test" }, adapter: db.value })).rejects.toMatchObject({ code: "owner_mismatch" });
    expect(db.value.readMemory).not.toHaveBeenCalled();
    expect(db.mergeMemory).not.toHaveBeenCalled();
  });

  it("rejects owner IDs embedded in an export instead of trusting caller-supplied ownership", async () => {
    const db = adapter();
    await expect(runTesterMemoryImport({ mode: "dry-run", rawExport: { ...makeExport("פרטי"), owner_id: identity.id },
      adapter: db.value })).rejects.toMatchObject({ code: "invalid_export" });
    expect(db.value.readMemory).not.toHaveBeenCalled();
  });

  it("previews the exact merge without writes and returns only a masked safe report", async () => {
    const db = adapter({ ...EMPTY_MEMORY, preferences: [{ id: "keep", text: "private existing text",
      updated_at: "2026-02-01T00:00:00.000Z", source: "conversation" }] });
    const result = await runTesterMemoryImport({ mode: "dry-run", rawExport: makeExport("private imported text"),
      adapter: db.value, now: Date.parse("2026-12-09T00:00:00.000Z") });

    expect(result.preview.patch.decisions).toHaveLength(1);
    expect(result.preview.mergedMemory.preferences[0]?.text).toBe("private existing text");
    expect(result.summary).toMatchObject({ mode: "dry-run", target: "p***@e***.test", inserted: 1, updated: 0 });
    expect(JSON.stringify(result.summary)).not.toContain("private");
    expect(db.mergeMemory).not.toHaveBeenCalled();
  });

  it("applies a reviewed import twice without duplicates", async () => {
    const db = adapter();
    const rawExport = makeExport("סיכום ראשוני");
    const preview = await runTesterMemoryImport({ mode: "dry-run", rawExport, adapter: db.value });
    const applied = await runTesterMemoryImport({ mode: "apply", rawExport, adapter: db.value,
      confirmPreviewDigest: preview.previewDigest });
    expect(applied.summary.mode).toBe("apply");
    expect(db.getMemory().decisions).toHaveLength(1);

    const repeatedPreview = await runTesterMemoryImport({ mode: "dry-run", rawExport, adapter: db.value });
    expect(repeatedPreview.preview.patch.decisions ?? []).toEqual([]);
    await runTesterMemoryImport({ mode: "apply", rawExport, adapter: db.value,
      confirmPreviewDigest: repeatedPreview.previewDigest });
    expect(db.getMemory().decisions).toHaveLength(1);
    expect(db.mergeMemory).toHaveBeenCalledTimes(1);
  });

  it("preserves a newer imported identity, applies newer source data, and keeps unrelated memory", async () => {
    const rawExport = makeExport("old imported value", "2026-01-01T00:00:00.000Z", "same-decision");
    const initial = await runTesterMemoryImport({ mode: "dry-run", rawExport, adapter: adapter().value });
    const importedId = initial.preview.patch.decisions![0]!.id;
    const db = adapter({ ...EMPTY_MEMORY,
      decisions: [{ id: importedId, text: "The user's newer edit", date: "2026-01-02",
        updated_at: "2026-02-01T00:00:00.000Z", source: "conversation" }],
      agreements: [{ id: "unrelated", text: "keep this", updated_at: "2026-02-02T00:00:00.000Z" }],
    });
    const stale = await runTesterMemoryImport({ mode: "dry-run", rawExport, adapter: db.value });
    expect(stale.preview.patch.decisions ?? []).toEqual([]);
    expect(stale.preview.mergedMemory.decisions[0]?.text).toBe("The user's newer edit");
    expect(stale.preview.mergedMemory.agreements[0]?.id).toBe("unrelated");

    const newerExport = makeExport("corrected imported value", "2026-03-01T00:00:00.000Z", "same-decision");
    const newer = await runTesterMemoryImport({ mode: "dry-run", rawExport: newerExport, adapter: db.value });
    expect(newer.preview.patch.decisions).toHaveLength(1);
    expect(newer.preview.mergedMemory.decisions[0]?.text).toBe("corrected imported value");
    await runTesterMemoryImport({ mode: "apply", rawExport: newerExport, adapter: db.value,
      confirmPreviewDigest: newer.previewDigest });
    expect(db.getMemory().decisions[0]?.text).toBe("corrected imported value");
  });

  it("requires a matching reviewed preview digest before any apply write", async () => {
    const db = adapter();
    await expect(runTesterMemoryImport({ mode: "apply", rawExport: makeExport("text"), adapter: db.value,
      confirmPreviewDigest: "wrong" })).rejects.toBeInstanceOf(ImportError);
    expect(db.mergeMemory).not.toHaveBeenCalled();
  });

  it("uses the target user's JWT for identity, memory reads, and the RLS merge RPC", async () => {
    const authorizations: string[] = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      authorizations.push(new Headers(init?.headers).get("authorization") ?? "");
      const url = String(input);
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: identity.id, email: identity.email,
        email_confirmed_at: "2026-01-01T00:00:00Z" });
      if (url.includes("/rest/v1/companion_memory?")) return Response.json([]);
      if (url.endsWith("/rest/v1/rpc/companion_merge_memory")) return Response.json({});
      return new Response(null, { status: 404 });
    };
    const db = createSupabaseMemoryImportAdapter({ url: "https://example.supabase.co", anonKey: "anon-key",
      accessToken: "target-owner-jwt", fetchImpl });
    await db.verifyIdentity();
    await db.readMemory();
    await db.mergeMemory({ decisions: [{ id: "import:v1:test", text: "secret", source: "tester_import",
      updated_at: "2026-01-01T00:00:00Z" }] });

    expect(authorizations).toEqual(Array(3).fill("Bearer target-owner-jwt"));
  });
});
