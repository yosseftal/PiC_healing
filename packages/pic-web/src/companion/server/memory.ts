import type { CompanionMemoryCollection, CompanionMemoryData, CompanionMemoryEntry } from "../protocol.js";

export const MEMORY_COLLECTIONS: CompanionMemoryCollection[] = [
  "decisions", "preferences", "dated_ratings", "agreements", "practices", "journal",
];

export const EMPTY_MEMORY: CompanionMemoryData = {
  decisions: [], preferences: [], dated_ratings: [], agreements: [], practices: [], journal: [],
};

export interface HistoryExcerpt {
  conversation_id: string;
  title: string;
  role: "user" | "assistant";
  excerpt: string;
  created_at: string;
}

const ENTRY_FIELDS: Record<CompanionMemoryCollection, string[]> = {
  decisions: ["text"],
  preferences: ["text"],
  dated_ratings: ["topic_id", "topic", "scale", "value", "rated_at", "text"],
  agreements: ["text"],
  practices: ["name", "space", "topic", "essence", "practice", "perDay", "duration", "start", "checkDate", "notes", "status"],
  journal: ["date", "text"],
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedText(value: unknown, maximum = 4000): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.slice(0, maximum) : null;
}

/** Parse model JSON as a partial patch. The database merge preserves every omitted entry. */
function identityText(value: unknown): string {
  return typeof value === "string" ? value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase() : "";
}

function matchingExisting(collection: CompanionMemoryCollection, candidate: Record<string, unknown>,
  existing: CompanionMemoryData): CompanionMemoryEntry | undefined {
  const rows = existing[collection];
  if (collection === "journal") return rows.find((entry) => identityText(entry.date) === identityText(candidate.date));
  if (collection === "practices") return rows.find((entry) => identityText(entry.name) === identityText(candidate.name));
  if (collection === "dated_ratings") return rows.find((entry) =>
    identityText(entry.topic_id || entry.topic) === identityText(candidate.topic_id || candidate.topic) &&
    identityText(entry.scale) === identityText(candidate.scale) &&
    identityText(entry.rated_at) === identityText(candidate.rated_at));
  return rows.find((entry) => identityText(entry.text) === identityText(candidate.text));
}

export function parseMemoryPatch(raw: string, now: number,
  existing: CompanionMemoryData = EMPTY_MEMORY): Partial<CompanionMemoryData> {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let parsed: unknown;
  try { parsed = JSON.parse(cleaned); } catch { return {}; }
  if (!isObject(parsed)) return {};
  const result: Partial<CompanionMemoryData> = {};
  for (const collection of MEMORY_COLLECTIONS) {
    const rows = parsed[collection];
    if (!Array.isArray(rows)) continue;
    const entries: CompanionMemoryEntry[] = [];
    for (const rawEntry of rows.slice(0, 100)) {
      if (!isObject(rawEntry)) continue;
      const sameEntry = matchingExisting(collection, rawEntry, existing);
      const requestedId = boundedText(rawEntry.id, 100);
      const trustedId = requestedId !== null && existing[collection].some((entry) => entry.id === requestedId)
        ? requestedId : sameEntry?.id;
      const entry: CompanionMemoryEntry = {
        id: trustedId ?? globalThis.crypto.randomUUID(),
        updated_at: new Date(now).toISOString(),
        source: "conversation",
      };
      let valid = true;
      for (const key of ENTRY_FIELDS[collection]) {
        const value = rawEntry[key];
        if (typeof value === "string") entry[key] = value.slice(0, 4000);
        else if (typeof value === "number" && Number.isFinite(value)) entry[key] = value;
        else if (typeof value === "boolean") entry[key] = value;
      }
      if (collection === "journal" && !boundedText(entry.date, 10)) valid = false;
      if (collection === "dated_ratings" && !boundedText(entry.rated_at, 40)) valid = false;
      if (collection === "practices" && !boundedText(entry.name)) valid = false;
      if ((collection === "decisions" || collection === "preferences" || collection === "agreements") &&
        !boundedText(entry.text)) valid = false;
      if (valid) entries.push(entry);
    }
    result[collection] = entries;
  }
  return result;
}

/** Conservative fallback budget: count each Unicode character as almost one model token. */
export function boundHistoryExcerpts(rows: HistoryExcerpt[], maxTokens = 500): string {
  const safeLimit = Math.min(500, Math.max(0, maxTokens));
  const selected = rows.slice(0, 3);
  const lines: string[] = [];
  const perExcerptBudget = Math.floor((safeLimit - Math.max(0, selected.length - 1)) / Math.max(1, selected.length));
  for (const row of selected) {
    const date = new Date(row.created_at).toLocaleDateString("he-IL", { timeZone: "Asia/Jerusalem" });
    const header = `[${date} · ${row.title.slice(0, 60)} · ${row.role === "user" ? "User" : "Companion"}] `;
    const headerCost = Math.ceil(Array.from(header).length * 0.9);
    const remaining = perExcerptBudget - headerCost;
    if (remaining <= 0) break;
    const content = Array.from(row.excerpt).slice(0, Math.floor(remaining / 0.9)).join("");
    if (content.trim() === "") continue;
    const line = header + content;
    lines.push(line);
  }
  return lines.join("\n");
}

export function parseStoredMemory(raw: unknown): CompanionMemoryData {
  if (!isObject(raw)) return { ...EMPTY_MEMORY };
  const result = { ...EMPTY_MEMORY };
  for (const collection of MEMORY_COLLECTIONS) {
    const rows = raw[collection];
    if (Array.isArray(rows)) result[collection] = rows.filter(isObject) as CompanionMemoryEntry[];
  }
  return result;
}
