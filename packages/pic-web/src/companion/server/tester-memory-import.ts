import { createHash } from "node:crypto";
import type { CompanionMemoryCollection, CompanionMemoryData, CompanionMemoryEntry } from "../protocol.js";

const MEMORY_COLLECTIONS: CompanionMemoryCollection[] = [
  "decisions", "preferences", "dated_ratings", "agreements", "practices", "journal",
];
const emptyMemory = (): CompanionMemoryData => ({
  decisions: [], preferences: [], dated_ratings: [], agreements: [], practices: [], journal: [],
});

const COLLECTION_FIELDS: Record<CompanionMemoryCollection, readonly string[]> = {
  decisions: ["text", "date"],
  preferences: ["text", "date"],
  dated_ratings: ["topic_id", "topic", "scale", "value", "rated_at", "text"],
  agreements: ["text", "date"],
  practices: ["name", "space", "topic", "essence", "practice", "perDay", "duration", "start", "checkDate", "notes", "status"],
  journal: ["date", "text"],
};
const ROOT_FIELDS = new Set(["schema_version", "owner_email", "memory_data"]);
const ENTRY_BASE_FIELDS = new Set(["id", "updated_at", "source", "record_key"]);

export interface VerifiedImportIdentity { id: string; email: string }
export interface MemoryImportAdapter {
  verifyIdentity(): Promise<VerifiedImportIdentity>;
  readMemory(): Promise<unknown>;
  mergeMemory(patch: Partial<CompanionMemoryData>): Promise<void>;
}
export class ImportError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; this.name = "ImportError"; }
}

export interface MemoryImportPreview {
  target: string;
  patch: Partial<CompanionMemoryData>;
  mergedMemory: CompanionMemoryData;
  diff: { inserted: number; updated: number; unchanged: number; byCollection: Record<string, number> };
}
export interface MemoryImportResult {
  previewDigest: string;
  preview: MemoryImportPreview;
  summary: {
    ok: true;
    mode: "dry-run" | "apply";
    target: string;
    inserted: number;
    updated: number;
    unchanged: number;
    previewDigest: string;
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (!isObject(value)) return JSON.stringify(value);
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
}

function normalizedEmail(email: string): string { return email.trim().normalize("NFKC").toLocaleLowerCase("en-US"); }

export function maskImportEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@", 2);
  const labels = domain.split(".");
  const topLevel = labels.pop() ?? "";
  const domainName = labels.join(".");
  return `${local.slice(0, 1)}***@${domainName.slice(0, 1)}***${domainName.includes(".") ? ".***" : ""}.${topLevel}`;
}

function sourceIdentity(collection: CompanionMemoryCollection, row: Record<string, unknown>, updatedAt: string): string {
  const sourceId = typeof row.id === "string" ? row.id.trim() : "";
  if (sourceId !== "") return `source-id:${sourceId}`;
  const recordKey = typeof row.record_key === "string" ? row.record_key.trim() : "";
  if (recordKey !== "") return `record-key:${recordKey}`;
  const textKey = (value: unknown) => typeof value === "string" ? value.normalize("NFKC").trim().replace(/\s+/g, " ") : "";
  switch (collection) {
    case "dated_ratings": return [row.topic_id ?? row.topic, row.scale, row.rated_at].map(textKey).join("\u0000");
    case "practices": return [row.name, row.start ?? updatedAt].map(textKey).join("\u0000");
    case "journal": return [row.date, row.text].map(textKey).join("\u0000");
    case "decisions": case "preferences": case "agreements":
      return [row.text, row.date ?? updatedAt].map(textKey).join("\u0000");
  }
}

function stableImportId(ownerId: string, collection: CompanionMemoryCollection, sourceKey: string): string {
  const digest = createHash("sha256").update(`${ownerId}\u0000${collection}\u0000${sourceKey}`).digest("hex").slice(0, 40);
  return `tester-import:v1:${digest}`;
}

function validateTimestamp(value: unknown): value is string {
  return typeof value === "string" && value.includes("T") && Number.isFinite(Date.parse(value));
}

function validateRow(collection: CompanionMemoryCollection, input: unknown, ownerId: string): CompanionMemoryEntry {
  if (!isObject(input)) throw new ImportError("invalid_entry");
  const allowed = new Set([...ENTRY_BASE_FIELDS, ...COLLECTION_FIELDS[collection]]);
  if (Object.keys(input).some((key) => !allowed.has(key))) throw new ImportError("invalid_entry_field");
  if (!validateTimestamp(input.updated_at)) throw new ImportError("invalid_entry_timestamp");
  if (input.id !== undefined && (typeof input.id !== "string" || input.id.trim() === "" || input.id.length > 200)) {
    throw new ImportError("invalid_entry_identity");
  }
  if (input.record_key !== undefined &&
    (typeof input.record_key !== "string" || input.record_key.trim() === "" || input.record_key.length > 200)) {
    throw new ImportError("invalid_entry_identity");
  }

  const entry: CompanionMemoryEntry = {
    id: stableImportId(ownerId, collection, sourceIdentity(collection, input, input.updated_at)),
    updated_at: input.updated_at,
    source: "tester_import",
  };
  for (const field of COLLECTION_FIELDS[collection]) {
    const value = input[field];
    if (value === undefined) continue;
    if (typeof value === "string") {
      if (value.length > 4000) throw new ImportError("entry_too_large");
      entry[field] = value;
    } else if (typeof value === "number" && Number.isFinite(value)) entry[field] = value;
    else if (typeof value === "boolean") entry[field] = value;
    else throw new ImportError("invalid_entry_value");
  }

  if (["decisions", "preferences", "agreements"].includes(collection) &&
    (typeof entry.text !== "string" || entry.text.trim() === "")) throw new ImportError("invalid_entry");
  if (collection === "dated_ratings" &&
    ((typeof entry.topic !== "string" && typeof entry.topic_id !== "string") ||
      typeof entry.scale !== "string" || typeof entry.rated_at !== "string" ||
      !Number.isFinite(Date.parse(entry.rated_at)))) throw new ImportError("invalid_entry");
  if (collection === "practices" && (typeof entry.name !== "string" || entry.name.trim() === "")) {
    throw new ImportError("invalid_entry");
  }
  if (collection === "journal" &&
    (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
      typeof entry.text !== "string" || entry.text.trim() === "")) throw new ImportError("invalid_entry");
  return entry;
}

export function validateTesterMemoryExport(raw: unknown, identity: VerifiedImportIdentity): {
  ownerEmail: string;
  memory: Partial<CompanionMemoryData>;
} {
  if (!isObject(raw) || Object.keys(raw).some((key) => !ROOT_FIELDS.has(key)) || raw.schema_version !== 1 ||
    typeof raw.owner_email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.owner_email) ||
    !isObject(raw.memory_data)) throw new ImportError("invalid_export");
  if (normalizedEmail(raw.owner_email) !== normalizedEmail(identity.email)) throw new ImportError("owner_mismatch");
  const collections = new Set<string>(MEMORY_COLLECTIONS);
  if (Object.keys(raw.memory_data).some((key) => !collections.has(key))) throw new ImportError("invalid_collection");
  const memory: Partial<CompanionMemoryData> = {};
  for (const collection of MEMORY_COLLECTIONS) {
    const rows = raw.memory_data[collection];
    if (rows === undefined) continue;
    if (!Array.isArray(rows) || rows.length > 500) throw new ImportError("invalid_collection");
    const byId = new Map<string, CompanionMemoryEntry>();
    for (const rawRow of rows) {
      const row = validateRow(collection, rawRow, identity.id);
      const prior = byId.get(row.id);
      if (prior === undefined || Date.parse(row.updated_at) > Date.parse(prior.updated_at)) byId.set(row.id, row);
      else if (Date.parse(row.updated_at) === Date.parse(prior.updated_at) && canonical(row) !== canonical(prior)) {
        throw new ImportError("duplicate_identity_conflict");
      }
    }
    memory[collection] = [...byId.values()];
  }
  return { ownerEmail: raw.owner_email, memory };
}

function validateExistingMemory(raw: unknown): CompanionMemoryData {
  if (!isObject(raw)) throw new ImportError("existing_memory_invalid");
  const result = emptyMemory();
  for (const collection of MEMORY_COLLECTIONS) {
    const rows = raw[collection];
    if (!Array.isArray(rows)) throw new ImportError("existing_memory_invalid");
    for (const row of rows) {
      if (!isObject(row) || typeof row.id !== "string" || !validateTimestamp(row.updated_at)) {
        throw new ImportError("existing_memory_invalid");
      }
      result[collection].push(row as CompanionMemoryEntry);
    }
  }
  return result;
}

function buildPreview(memoryPatch: Partial<CompanionMemoryData>, current: CompanionMemoryData,
  target: string, now: number): MemoryImportPreview {
  const mergedMemory = structuredClone(current);
  const patch: Partial<CompanionMemoryData> = {};
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - 119);
  const journalCutoff = cutoff.toISOString().slice(0, 10);
  const byCollection: Record<string, number> = {};
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;

  for (const collection of MEMORY_COLLECTIONS) {
    const importedRows = memoryPatch[collection] ?? [];
    const changes: CompanionMemoryEntry[] = [];
    for (const row of importedRows) {
      if (collection === "journal" && typeof row.date === "string" && row.date < journalCutoff) {
        unchanged++;
        continue;
      }
      const priorIndex = mergedMemory[collection].findIndex((entry) => entry.id === row.id);
      if (priorIndex < 0) {
        mergedMemory[collection].push(row);
        changes.push(row);
        inserted++;
      } else {
        const prior = mergedMemory[collection][priorIndex]!;
        if (Date.parse(row.updated_at) > Date.parse(prior.updated_at)) {
          mergedMemory[collection][priorIndex] = { ...prior, ...row };
          changes.push(row);
          updated++;
        } else unchanged++;
      }
    }
    byCollection[collection] = importedRows.length;
    if (changes.length > 0 || (collection === "journal" && importedRows.length > 0)) patch[collection] = changes;
  }

  if (patch.journal !== undefined) {
    mergedMemory.journal = mergedMemory.journal.filter((entry) =>
      typeof entry.date === "string" && entry.date >= journalCutoff)
      .sort((left, right) => String(right.date).localeCompare(String(left.date)));
  }

  return { target, patch, mergedMemory, diff: { inserted, updated, unchanged, byCollection } };
}

export async function runTesterMemoryImport(input: {
  mode: "dry-run" | "apply";
  rawExport: unknown;
  adapter: MemoryImportAdapter;
  confirmPreviewDigest?: string;
  now?: number;
}): Promise<MemoryImportResult> {
  const identity = await input.adapter.verifyIdentity();
  if (identity.id.trim() === "" || identity.email.trim() === "") throw new ImportError("identity_verification_failed");
  const exported = validateTesterMemoryExport(input.rawExport, identity);
  const current = validateExistingMemory(await input.adapter.readMemory());
  const target = maskImportEmail(identity.email);
  const preview = buildPreview(exported.memory, current, target, input.now ?? Date.now());
  const previewDigest = createHash("sha256").update(`${identity.id}\u0000${canonical(preview)}`).digest("hex");

  if (input.mode === "apply") {
    if (typeof input.confirmPreviewDigest !== "string" || input.confirmPreviewDigest !== previewDigest) {
      throw new ImportError("preview_mismatch");
    }
    if (Object.values(preview.patch).some((rows) => rows !== undefined && rows.length > 0)) {
      await input.adapter.mergeMemory(preview.patch);
    }
  }

  return { previewDigest, preview, summary: {
    ok: true, mode: input.mode, target, inserted: preview.diff.inserted, updated: preview.diff.updated,
    unchanged: preview.diff.unchanged, previewDigest,
  } };
}

export interface SupabaseMemoryImportConfig {
  url: string;
  anonKey: string;
  accessToken: string;
  fetchImpl?: typeof fetch;
}

export function createSupabaseMemoryImportAdapter(config: SupabaseMemoryImportConfig): MemoryImportAdapter {
  const base = config.url.replace(/\/$/, "");
  const fetchImpl = config.fetchImpl ?? fetch;
  const headers = (extra: Record<string, string> = {}) => ({
    apikey: config.anonKey,
    authorization: `Bearer ${config.accessToken}`,
    ...extra,
  });
  return {
    async verifyIdentity() {
      let response: Response;
      try { response = await fetchImpl(`${base}/auth/v1/user`, { headers: headers() }); }
      catch { throw new ImportError("identity_verification_failed"); }
      if (!response.ok) throw new ImportError("identity_verification_failed");
      let user: unknown;
      try { user = await response.json(); } catch { throw new ImportError("identity_verification_failed"); }
      if (!isObject(user) || typeof user.id !== "string" || typeof user.email !== "string" ||
        !user.email_confirmed_at) throw new ImportError("identity_verification_failed");
      return { id: user.id, email: user.email };
    },
    async readMemory() {
      let response: Response;
      try {
        response = await fetchImpl(`${base}/rest/v1/companion_memory?select=memory_data&limit=1`, {
          headers: headers(),
        });
      } catch { throw new ImportError("memory_read_failed"); }
      if (!response.ok) throw new ImportError("memory_read_failed");
      let rows: unknown;
      try { rows = await response.json(); } catch { throw new ImportError("memory_read_failed"); }
      if (!Array.isArray(rows) || (rows.length > 0 && (!isObject(rows[0]) || !isObject(rows[0].memory_data)))) {
        throw new ImportError("memory_read_failed");
      }
      return rows.length === 0 ? emptyMemory() : rows[0].memory_data;
    },
    async mergeMemory(patch) {
      let response: Response;
      try {
        response = await fetchImpl(`${base}/rest/v1/rpc/companion_merge_memory`, {
          method: "POST",
          headers: headers({ "content-type": "application/json" }),
          body: JSON.stringify({ p_patch: patch }),
        });
      } catch { throw new ImportError("memory_merge_failed"); }
      if (!response.ok) throw new ImportError("memory_merge_failed");
      await response.body?.cancel().catch(() => undefined);
    },
  };
}
