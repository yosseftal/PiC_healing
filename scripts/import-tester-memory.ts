import { open, readFile, realpath, stat, chmod, unlink } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createSupabaseMemoryImportAdapter,
  ImportError,
  runTesterMemoryImport,
} from "../packages/pic-web/src/companion/server/tester-memory-import.ts";

interface Arguments {
  mode: "dry-run" | "apply";
  inputFile: string;
  previewFile?: string;
  confirmPreview?: string;
}

function parseArguments(args: string[]): Arguments | "help" {
  let mode: Arguments["mode"] | undefined;
  let inputFile: string | undefined;
  let previewFile: string | undefined;
  let confirmPreview: string | undefined;
  for (let index = 0; index < args.length; index++) {
    const value = args[index];
    if (value === "--help" || value === "-h") return "help";
    if (value === "--dry-run" || value === "--apply") {
      if (mode !== undefined) throw new ImportError("invalid_arguments");
      mode = value === "--dry-run" ? "dry-run" : "apply";
      continue;
    }
    const next = args[index + 1];
    if (value === "--input-file" && next !== undefined) { inputFile = next; index++; continue; }
    if (value === "--preview-file" && next !== undefined) { previewFile = next; index++; continue; }
    if (value === "--confirm-preview" && next !== undefined) { confirmPreview = next; index++; continue; }
    throw new ImportError("invalid_arguments");
  }
  if (mode === undefined || inputFile === undefined ||
    (mode === "dry-run" && (previewFile === undefined || confirmPreview !== undefined)) ||
    (mode === "apply" && (confirmPreview === undefined || previewFile !== undefined))) {
    throw new ImportError("invalid_arguments");
  }
  return { mode, inputFile, previewFile, confirmPreview };
}

function isWithin(root: string, candidate: string): boolean {
  const path = relative(root, candidate);
  return path === "" || (!path.startsWith(`..${sep}`) && path !== ".." && !isAbsolute(path));
}

async function externalInputPath(file: string, repositoryRoot: string): Promise<string> {
  let absolute: string;
  try { absolute = await realpath(resolve(file)); }
  catch { throw new ImportError("input_unavailable"); }
  if (isWithin(repositoryRoot, absolute)) throw new ImportError("input_must_be_outside_repository");
  return absolute;
}

async function secureWritePreview(file: string, repositoryRoot: string, inputFile: string, contents: string): Promise<void> {
  const absolute = resolve(file);
  if (absolute === inputFile) throw new ImportError("preview_path_invalid");
  let parent: string;
  try { parent = await realpath(dirname(absolute)); }
  catch { throw new ImportError("preview_path_invalid"); }
  const output = resolve(parent, absolute.slice(dirname(absolute).length + 1));
  if (isWithin(repositoryRoot, output)) throw new ImportError("preview_must_be_outside_repository");
  let created = false;
  try {
    const handle = await open(output, "wx", 0o600);
    created = true;
    await handle.writeFile(contents, "utf8");
    await handle.sync();
    await handle.close();
    await chmod(output, 0o600);
  } catch {
    if (created) await unlink(output).catch(() => undefined);
    throw new ImportError("preview_write_failed");
  }
}

async function run(): Promise<void> {
  const parsed = parseArguments(process.argv.slice(2));
  if (parsed === "help") {
    process.stdout.write([
      "Tester memory import (caller JWT only)",
      "Dry run: node --experimental-strip-types scripts/import-tester-memory.ts --dry-run",
      "  --input-file <outside-repo.json> --preview-file <outside-repo-preview.json>",
      "Apply:    node --experimental-strip-types scripts/import-tester-memory.ts --apply",
      "  --input-file <outside-repo.json> --confirm-preview <sha256>",
      "Required environment: SUPABASE_URL, SUPABASE_ANON_KEY, COMPANION_IMPORT_ACCESS_TOKEN",
      "The apply digest must match a fresh dry-run for the same file and current memory.",
    ].join("\n") + "\n");
    return;
  }

  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const inputFile = await externalInputPath(parsed.inputFile, repositoryRoot);
  let rawText: string;
  try {
    const info = await stat(inputFile);
    if (!info.isFile() || info.size > 5 * 1024 * 1024) throw new ImportError("input_size_invalid");
    rawText = await readFile(inputFile, "utf8");
  } catch (error) {
    if (error instanceof ImportError) throw error;
    throw new ImportError("input_unavailable");
  }
  let rawExport: unknown;
  try { rawExport = JSON.parse(rawText); } catch { throw new ImportError("invalid_export"); }
  rawText = "";

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
  const accessToken = process.env.COMPANION_IMPORT_ACCESS_TOKEN;
  if (!supabaseUrl || !anonKey || !accessToken) throw new ImportError("configuration_missing");
  const adapter = createSupabaseMemoryImportAdapter({ url: supabaseUrl, anonKey, accessToken });
  const result = await runTesterMemoryImport({ mode: parsed.mode, rawExport, adapter,
    confirmPreviewDigest: parsed.confirmPreview });

  if (parsed.mode === "dry-run" && parsed.previewFile !== undefined) {
    const privatePreview = JSON.stringify({ previewDigest: result.previewDigest, ...result.preview }, null, 2);
    await secureWritePreview(parsed.previewFile, repositoryRoot, inputFile, privatePreview);
  }
  process.stdout.write(JSON.stringify({ ...result.summary,
    previewFileWritten: parsed.mode === "dry-run" }) + "\n");
}

if (import.meta.main) {
  run().catch((error: unknown) => {
    const code = error instanceof ImportError ? error.code : "import_failed";
    process.stderr.write(JSON.stringify({ ok: false, error: code }) + "\n");
    process.exitCode = 1;
  });
}
