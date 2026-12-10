/** Private PIC knowledge loading and retrieval. Server-only. */

export interface KnowledgeFile { f: string; t: string }
export interface KnowledgeChunk extends KnowledgeFile { h: string }

export interface KnowledgeBundle {
  v: string;
  instructions: string;
  always: KnowledgeFile[];
  chunks: KnowledgeChunk[];
  treatments: string[];
  treatmentAliases: Record<string, string[]>;
}

export type TreatmentLookup =
  | { kind: "match"; name: string; text: string }
  | { kind: "ambiguous"; candidates: string[] }
  | { kind: "not_found" };

const DEFAULT_ALIASES: Record<string, string[]> = {
  "grounding through the feet": ["קרקוע", "קרקוע דרך כפות הרגליים", "הארקה"],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAliases(raw: unknown): Record<string, string[]> {
  if (!isRecord(raw)) return {};
  const result: Record<string, string[]> = {};
  for (const [name, aliases] of Object.entries(raw)) {
    if (!Array.isArray(aliases) || !aliases.every((alias) => typeof alias === "string")) continue;
    result[name] = aliases;
  }
  return result;
}

export function parseKnowledgeBundle(raw: unknown): KnowledgeBundle {
  if (!isRecord(raw) || typeof raw.instructions !== "string" || !Array.isArray(raw.always) ||
    !Array.isArray(raw.chunks) || !Array.isArray(raw.treatments)) {
    throw new Error("Companion knowledge bundle has an unexpected shape");
  }
  const isFile = (value: unknown): value is KnowledgeFile => isRecord(value) &&
    typeof value.f === "string" && typeof value.t === "string";
  if (!raw.always.every(isFile) || !raw.chunks.every((value) => isFile(value) && isRecord(value) &&
    typeof value.h === "string") || !raw.treatments.every((value) => typeof value === "string")) {
    throw new Error("Companion knowledge bundle has an unexpected shape");
  }
  return {
    v: typeof raw.v === "string" ? raw.v : "",
    instructions: raw.instructions,
    always: raw.always,
    chunks: raw.chunks as KnowledgeChunk[],
    treatments: raw.treatments,
    treatmentAliases: parseAliases(raw.treatment_aliases ?? raw.treatmentAliases ?? raw.aliases),
  };
}

const FINAL: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
const STOP = new Set("את של על עם זה זו זאת לא כן גם או כל יש אני הוא היא הם מה איך אם כי אבל רק עוד לי לך לו לה".split(" "));

export function normalizeText(text: string): string {
  return text.replace(/[֑-ׇ]/g, "").replace(/[ךםןףץ]/g, (letter) => FINAL[letter] ?? letter).toLowerCase()
    .replace(/[^א-תa-z0-9]+/g, " ").trim();
}

function terms(text: string): string[] {
  return normalizeText(text).split(" ").filter((term) => term.length > 1 && !STOP.has(term));
}

function editSimilarity(left: string, right: string): number {
  if (left === right) return 1;
  if (left === "" || right === "") return 0;
  const previous = Array.from({ length: right.length + 1 }, (_, i) => i);
  for (let row = 1; row <= left.length; row++) {
    let diagonal = previous[0] ?? 0;
    previous[0] = row;
    for (let column = 1; column <= right.length; column++) {
      const above = previous[column] ?? column;
      const cost = left[row - 1] === right[column - 1] ? 0 : 1;
      previous[column] = Math.min((previous[column - 1] ?? row) + 1, above + 1, diagonal + cost);
      diagonal = above;
    }
  }
  return 1 - (previous[right.length] ?? Math.max(left.length, right.length)) / Math.max(left.length, right.length);
}

function diceSimilarity(left: string, right: string): number {
  const grams = (value: string) => new Set(Array.from({ length: Math.max(0, value.length - 1) },
    (_, index) => value.slice(index, index + 2)));
  const leftGrams = grams(left);
  const rightGrams = grams(right);
  if (leftGrams.size === 0 || rightGrams.size === 0) return left === right ? 1 : 0;
  let common = 0;
  for (const gram of leftGrams) if (rightGrams.has(gram)) common += 1;
  return 2 * common / (leftGrams.size + rightGrams.size);
}

function similarity(query: string, candidate: string): number {
  if (query === candidate) return 1;
  if (query.length >= 3 && (candidate.includes(query) || query.includes(candidate))) return 0.92;
  const queryTerms = new Set(terms(query));
  const candidateTerms = new Set(terms(candidate));
  const shared = [...queryTerms].filter((term) => candidateTerms.has(term)).length;
  const tokenScore = queryTerms.size === 0 || candidateTerms.size === 0 ? 0 :
    shared / new Set([...queryTerms, ...candidateTerms]).size;
  return Math.max(tokenScore, diceSimilarity(query, candidate), editSimilarity(query, candidate));
}

interface TreatmentCandidate { name: string; aliases: string[]; score: number }

export class KnowledgeIndex {
  private readonly aliasesByName = new Map<string, string[]>();

  constructor(readonly bundle: KnowledgeBundle) {
    for (const name of bundle.treatments) {
      const aliases = [
        ...(bundle.treatmentAliases[name] ?? []),
        ...(DEFAULT_ALIASES[normalizeText(name)] ?? []),
      ];
      this.aliasesByName.set(name, aliases);
    }
  }

  retrieve(query: string, maxChars = 30_000): string {
    const scored = this.bundle.chunks.map((chunk, index) => ({ chunk, index,
      score: terms(`${chunk.h} ${chunk.t}`).reduce((sum, term) => sum + similarity(query, term), 0) }))
      .filter((item) => item.score > 0).sort((left, right) => right.score - left.score);
    let used = 0;
    const selected: string[] = [];
    for (const item of scored) {
      const text = this.formatChunk(item.chunk);
      if (used + text.length > maxChars) continue;
      selected.push(text);
      used += text.length;
      if (selected.length >= 8) break;
    }
    return selected.join("\n\n---\n\n");
  }

  getTreatment(query: string): TreatmentLookup {
    const normalized = normalizeText(query);
    if (normalized.length < 2) return { kind: "not_found" };
    const candidates: TreatmentCandidate[] = this.bundle.treatments.map((name) => {
      const aliases = this.aliasesByName.get(name) ?? [];
      const names = [name, ...aliases];
      const score = Math.max(...names.map((candidate) => similarity(normalized, normalizeText(candidate))));
      return { name, aliases, score };
    }).sort((left, right) => right.score - left.score);
    const best = candidates[0];
    if (best === undefined || best.score < 0.68) return { kind: "not_found" };
    const close = candidates.filter((candidate) => candidate.score >= Math.max(0.68, best.score - 0.08));
    if (close.length > 1 && (best.score < 0.86 || best.score - (close[1]?.score ?? 0) < 0.12)) {
      return { kind: "ambiguous", candidates: close.slice(0, 3).map((candidate) => candidate.name) };
    }
    const chunks = this.bundle.chunks.filter((chunk) => this.chunkBelongsToTreatment(chunk, best.name));
    if (chunks.length === 0) return { kind: "not_found" };
    return { kind: "match", name: best.name, text: chunks.map((chunk) => this.formatChunk(chunk)).join("\n\n") };
  }

  formatChunk(chunk: KnowledgeChunk): string {
    return `[${chunk.f}${chunk.h ? ` | ${chunk.h}` : ""}]\n${chunk.t}`;
  }

  private chunkBelongsToTreatment(chunk: KnowledgeChunk, name: string): boolean {
    const canonical = normalizeText(name);
    const heading = normalizeText(chunk.h);
    const lastHeading = normalizeText(chunk.h.split(" > ").pop() ?? "");
    const contentHeading = normalizeText(chunk.t.match(/^#{1,6}\s+(.+)$/m)?.[1] ?? "");
    return lastHeading === canonical || heading.includes(canonical) || contentHeading.includes(canonical);
  }
}

export interface KnowledgeSource {
  supabaseUrl: string;
  serviceRoleKey: string;
  bucket: string;
  object: string;
  fetchImpl?: typeof fetch;
}

const CACHE_MS = 10 * 60 * 1000;
let cached: { key: string; expiresAt: number; index: KnowledgeIndex } | null = null;
let pending: { key: string; promise: Promise<KnowledgeIndex> } | null = null;

export async function loadKnowledgeIndex(source: KnowledgeSource, now = Date.now()): Promise<KnowledgeIndex> {
  const key = `${source.supabaseUrl}|${source.bucket}|${source.object}`;
  if (cached?.key === key && now < cached.expiresAt) return cached.index;
  if (pending?.key === key) return pending.promise;
  const fetchImpl = source.fetchImpl ?? fetch;
  const url = `${source.supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${encodeURIComponent(source.bucket)}/` +
    source.object.split("/").map(encodeURIComponent).join("/");
  const promise = (async () => {
    const response = await fetchImpl(url, {
      headers: { authorization: `Bearer ${source.serviceRoleKey}`, apikey: source.serviceRoleKey },
    });
    if (!response.ok) throw new Error(`Companion knowledge could not be loaded (${response.status})`);
    const index = new KnowledgeIndex(parseKnowledgeBundle(await response.json()));
    cached = { key, index, expiresAt: now + CACHE_MS };
    return index;
  })();
  pending = { key, promise };
  try {
    return await promise;
  } finally {
    if (pending?.promise === promise) pending = null;
  }
}

export function clearKnowledgeCacheForTest(): void {
  cached = null;
  pending = null;
}
