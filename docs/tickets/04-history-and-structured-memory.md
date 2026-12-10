# 04: Searchable conversation history and structured memory

**What to build:** An Event Manager can ask the Companion to recall relevant prior conversations and can inspect, correct,
and erase structured memory that supports continuity. This remains a private conversational aid, never a PIC source of truth.

**Blocked by:** 01: Authenticated Companion chat with owner isolation.

**Status:** implementation complete; live RLS and database-function verification pending.

- [x] `search_history` searches under the caller JWT/RLS scope and returns at most three ranked excerpts per call.
- [x] The combined result has a conservative 500-token fallback budget, including date/title/role metadata; excess text is
  clipped before it reaches the model.
- [x] `companion_memory` stores `decisions`, `preferences`, `dated_ratings`, `agreements`, `practices`, and `journal` in
  validated JSONB arrays. Entry writes require a stable id and update timestamp.
- [x] Practice records retain the pilot fields including `practice`, topic identity, scale, status, and dated ratings without
  writing to canonical Player or treatment records.
- [x] Memory writes use an atomic database JSONB merge/upsert by entry identity and timestamp. Partial and stale writes preserve
  unrelated/newer entries. Daily journal entries are pruned to the latest 120 days.
- [x] Owner-scoped RLS and caller-JWT RPCs support reading memory, merging edits, deleting one entry, and clearing all memory.
- [x] Memory refreshes after each third successfully persisted assistant reply and when an Event Manager switches conversations;
  failed replies do not advance the cadence.
- [x] The server sends the latest seven daily journal entries and bounded structured memory to model context.
- [x] The Event Manager can inspect, correct, and erase individual entries or erase all memory from the Companion UI. Journal
  entries are view-only, with deletion available.
- [x] Memory is identified in the prompt and UI as conversational context, not authoritative PIC data.
- [x] API database calls and history search use the caller JWT. SQL policies scope memory rows to `auth.uid()` and revoke anon
  table/RPC access.
- [ ] Database-level tests prove atomic merge, stale-write behavior, concurrent partial updates, JSONB constraints, and
  cross-owner RLS denial against a local or staging Supabase instance.
- [x] Unit/component tests cover bounded search results, memory normalization and identity reuse, reply cadence, conversation
  switch refresh, transient reminder isolation, and memory UI editing/deletion.

## Verification

- [ ] With two Event Managers, demonstrate that each can retrieve only their own dated history and memory.
- [x] Mock a broad history result and verify no more than three excerpts or the conservative 500-token budget reaches the model.
- [x] Confirm the prompt frames memory as user-stated conversational context and does not write to PIC records.
- [ ] Apply partial, newer, and stale writes to the database; verify unrelated JSONB entries survive and the newer value wins.
- [x] Demonstrate memory view, correction, per-entry deletion, and clear-all controls in the Companion component test.
- [ ] Run the migration and verify its RLS/RPC behavior against local or staging Supabase.
- [x] Run workspace typecheck, strict server/API typecheck, Companion Vitest suite, focused ESLint, and workspace dependency
  cruiser. The full web graph's additional `--noUncheckedIndexedAccess` check is blocked by existing errors in
  `pic-engine/src/content-parser/index.ts`.

## Resolution

### Solution path

- AC-01–02: `search_history` calls a server-side Postgres full-text RPC through the caller's JWT. The SQL function is
  `SECURITY INVOKER`, respects message/conversation RLS, limits rows to three, and returns short snippets. A conservative
  server-side character/token estimate bounds formatted metadata and excerpts before model dispatch.
- AC-03–05: the migration creates an owner-keyed JSONB memory row with all six collections and validates collection shape,
  entry identity, and timestamp. Atomic upsert merges by identity and timestamp; stale updates are ignored. The journal merge
  retains 120 days. Practice records include the pilot's `practice` field as well as topic and rating context.
- AC-06–07: memory reads, merges, per-entry deletion, clear-all, and conversation search use the Event Manager's JWT. The
  handler invokes a quick structured extraction after every third persisted assistant reply and on conversation switch.
  Failed sends do not count. The prompt receives bounded structured memory and the latest seven journal days.
- AC-08–09: the UI presents memory separately from PIC state, supports field correction and entry deletion, and offers
  clear-all. Journal entries are readable and deletable, but not editable.
- AC-10–11: owner RLS policies protect the memory row, and history search executes as the authenticated caller. Mock tests
  verify caller JWT propagation. Actual two-owner denial remains a staging/local database verification gate.
- AC-12–13: tests cover model-patch normalization, stable identity reuse, bounded excerpts, three-reply cadence, conversation
  switch refresh, and UI edits/deletion. SQL merge concurrency and real RLS tests remain pending because no usable local or
  staging Supabase connection is available in this execution environment.

### Architectural decisions

- The dual `inProcess` and `convNote` reminders are stored in the server prompt module and attached only to a cloned model
  request. The original turns remain unchanged for persistence and retry reconstruction.
- Memory JSONB writes go through an atomic invoker RPC using the caller JWT. The service-role key remains limited to private
  knowledge retrieval.
- Structured memory remains conversational context. The Companion does not mutate NEMAR answers, ratings, Integrating state,
  Player state, or treatment outcomes.
- Search uses Postgres full-text ranking over RLS-visible companion messages, followed by server-side excerpt budgeting.
- The Ticket 04 implementation does not add a new core PIC table or change Ticket 03 muscle-testing behavior.

### Verification and deviations

- Companion Vitest: 22 tests passed serially, including component controls, memory helpers, reminder selection, history tool
  bounds, cadence, and switch-triggered refresh.
- Workspace `npm run typecheck` passed. Strict server/API `tsc --strict --noUncheckedIndexedAccess` passed. The same
  additional flag across the full web dependency graph reaches pre-existing `pic-engine/src/content-parser/index.ts` errors.
- `npm run depcruise --workspaces --if-present` passed with zero violations. Focused ESLint passed.
- Full `pic-web` Vitest run: 53 files passed (547 tests passed, 11 skipped); five remote Supabase suites failed because
  remote fetches were unavailable or `PIC_REGISTRATION_TEST_EMAIL` was not configured. The focused Companion suite passed
  22/22 tests.
- Migration was written but not applied or verified against Supabase. Two-owner RLS and SQL concurrency assertions remain
  staging gates. No remote credentials were used.
- Ticket 05 streaming/retry remains out of scope.
