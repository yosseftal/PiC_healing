# 07: Verified initial tester-memory import

**What to build:** A System Administrator can migrate an approved initial tester memory into the correct Event Manager's private structured memory, previewing the result before application and safely retrying without duplicate or misassigned data.

**Blocked by:** 04: Searchable conversation history and structured memory.

**Status:** implemented locally; staging migration and repository write access pending

- [x] The import utility accepts a separately provided, schema-validated tester-memory export; raw export data is never committed to Git or printed to logs.
- [x] Every imported record maps to a verified Event Manager account identity; unknown, ambiguous, or duplicate identities fail closed and are reported without personal content.
- [x] A dry-run previews counts, target identities in masked form, and validation errors without writing database rows.
- [x] Applying a reviewed import uses an atomic, idempotent JSONB merge/upsert by stable record identity and timestamp; it never replaces the whole memory document or erases existing decisions, preferences, dated ratings, agreements, or practices.
- [x] A repeated import does not create duplicates; a stale imported entry cannot overwrite a newer Event Manager edit, while unrelated existing memory entries remain intact.
- [x] The import preserves decision/preference distinction and source dates, and does not create or modify PIC ratings, NEMAR answers, Player state, treatment outcomes, or session completion.
- [x] A completion report records aggregate counts and safe error categories only; it does not include memory text, chat transcript, tokens, or session data.
- [x] Tests cover malformed export, identity mismatch, duplicate import, dry-run no-write behavior, idempotent merge, same-entry timestamp conflict, preservation of unrelated entries, RLS ownership, and content-free reporting.

## Verification

- [x] Run a dry-run against a synthetic tester export and verify there are no writes and the summary contains no personal text.
- [x] Import synthetic entries into a memory document with existing entries; apply twice and verify one correctly owned result per identity, no duplicates, and all unrelated records preserved.
- [x] Import an older value for an existing identity and verify the newer value remains; import a newer value and verify only that entry changes.
- [x] Attempt an unknown and cross-owner identity mapping and verify both are rejected before writing.
- [ ] Run strict typecheck and `npm run ci`.

## Resolution

### Solution Path

- Added a schema-versioned import core and CLI. The CLI requires an explicit `--dry-run` or digest-confirmed `--apply`, an input file outside the repository, and a caller access token for a confirmed Supabase account.
- The export email must match the signed-in account. `owner_id` is rejected in input and derived only from the verified JWT identity. The adapter uses the anon key plus that owner's JWT for Auth, REST reads, and the security-invoker merge RPC.
- Dry-run writes the exact merged JSONB preview to a newly created mode-0600 file outside the repository; terminal output contains a masked email, counts, and digest only. Apply re-reads current memory and rejects a changed preview digest.
- Added a migration that changes the database merge rule so equal timestamps are replay-safe and cannot replace an Event Manager's existing value.
- The tests cover schema validation, all six collections, mismatched identity, supplied owner-id rejection, dry-run non-mutation and redacted summary, apply/replay idempotency, stale/newer timestamp behavior, unrelated-entry preservation, digest confirmation, and caller-JWT propagation.

### Architectural Decisions

- Imports are owner-scoped by the caller JWT; no service-role credentials or arbitrary target owner IDs are accepted.
- Stable namespaced IDs make retries idempotent. Equal-timestamp conflicts preserve the existing value; only strictly newer imported records update it.
- Historical journal entries older than the existing 120-day retention are omitted from the merge.
- No PIC engine, NEMAR, Player, treatment outcome, or session-completion data is touched.

### Deviations and Verification

- The staging migration has not been applied, and no live Supabase import was run because this task had no staging credential setup. The migration must be applied before using the CLI against staging.
- Isolated strict TypeScript check passed for the importer, CLI, and importer tests. Package-wide `--strict --noUncheckedIndexedAccess` reports existing errors in the content parser, localization, and other unrelated files.
- Workspace `npm run typecheck` passed. `npm run lint` reports repository-wide ESLint parser errors because multiple `.scratch/w13-*` TypeScript roots are present.
- `vitest run src/companion`: 8 files and 50 tests passed. `npm run depcruise`: zero violations across 844 modules and 1,988 dependencies.
- CLI `--help` and a repository-input rejection smoke check passed. `npm run ci` could not start because Windows has no `sh` command in this environment.
- The repository `.git` directory is read-only in this workspace, so the required atomic ticket commit could not be created.
