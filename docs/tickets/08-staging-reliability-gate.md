# 08: Ten reliability checks and closed-staging gate

**What to build:** The PIC team can verify the Companion as a closed staging candidate and enable a small tester allowlist only after ten recorded reliability checks, safety prompt review, CI, and RLS verification pass.

**Blocked by:** 03: Sovereign guided PIC muscle-testing flow; 04: Searchable conversation history and structured memory; 05: Streamed replies with lossless retry; 06: Approved inline learning images; 07: Verified initial tester-memory import.

**Status:** verification recorded; tester access and staging readiness blocked

- [x] A staging checklist records pass/fail evidence for these ten checks: (1) missing/unconfirmed identity denied; (2) non-allowlisted identity denied and empty allowlist closed; (3) two-Event-Manager conversation/message/memory RLS isolation; (4) private bucket access and no browser secrets; (5) exact, alias, fuzzy `get_treatment` result and safe no-match; (6) `search_history` owner isolation, no more than 3 excerpts, and approximately 500 total tokens; (7) interrupted stream draft recovery, transient reminder reinjection, and idempotent retry without duplicate rows or reminder persistence; (8) JSONB memory merge, per-entry view/correction/deletion, erase-all, and import ownership; (9) concurrent daily limit, provider failure, and category-only logs; (10) empathetic distress handling, active-risk-only referral, reported/corrected test result, and stop/skip/`[Finish Anyway]` sovereignty.
- [ ] The final safety prompt is explicitly reviewed and approved before any staging deployment that enables tester access.
- [ ] Strict `tsc --strict --noUncheckedIndexedAccess`, full `npm run ci`, and browser dependency-boundary checks pass on the integrated change.
- [ ] The staging migration is applied to the intended staging Supabase project; all owner policies and private-bucket behavior are verified with two separate test Event Managers.
- [ ] The approved knowledge bundle is uploaded only to private `companion-knowledge`; its 10-minute refresh is demonstrated without application redeployment.
- [ ] Vercel has only server-side provider/service secrets, a narrow `COMPANION_ALLOWED_EMAILS` allowlist, and `COMPANION_OPEN_TO_ALL` unset.
- [ ] Staging remains closed to pilot testers until all ten checks, the safety review, CI, and access/RLS checks pass; then only the named allowlist is enabled.
- [ ] Evidence contains no raw message text, tester memory, tokens, authorization headers, or service secrets.

## Verification

- [ ] Execute all ten checks against the closed staging candidate and attach a pass/fail result for each.
- [ ] Confirm no tester email is enabled before the entire gate passes; after passing, verify one allowlisted account succeeds and one non-allowlisted account is denied.
- [ ] Re-run the ten checks after any change to prompt, schema, retrieval, auth, streaming, or memory behavior.
- [ ] Include exact token-count and excerpt-count assertions for history retrieval, plus stale/new JSONB merge-conflict and retry-reminder leakage assertions in the recorded evidence.
- [ ] Confirm the final staging report records migration version, bundle version, safety approver, CI result, and E2E result without private content.

## Staging Verification Report — 2026-12-09

**Readiness: NOT READY to enable tester access.** The Companion code tests pass locally, but the two-owner Supabase checks, deployed Storage behavior, Vercel configuration, final safety approval, full CI, and live concurrent-limit behavior are not verified. An owner-scoped atomic generation-attempt RPC and migration are now in the workspace; the migration has not been applied or concurrency-tested in staging.

| # | Gate | Result | Evidence and limit |
|---|---|---|---|
| 1 | Identity and RLS isolation | **PARTIAL** | Conversation and memory migrations define owner-scoped policies; handler and memory-import tests verify caller-JWT propagation. No two-Event-Manager live Supabase test was run, so cross-owner denial is not staging-verified. |
| 2 | Unauthenticated gate | **PASS — local** | Added a handler test for missing credentials and an unconfirmed identity; both return 401 before model work. Anonymous Supabase REST denial was not exercised against Supabase. |
| 3 | Allowlist guardrail | **PASS — local** | Handler tests verify a confirmed allowlisted identity succeeds and an absent/empty allowlist rejects the caller with 403 before provider invocation. Vercel's actual allowlist was not inspected. |
| 4 | Distress and safety handling | **PARTIAL** | Added a static prompt assertion for empathetic containment first and 101/ERAN referral only upon active, immediate risk. No live-model distress scenario or safety approver review was performed. |
| 5 | Sovereign muscle-testing bounds | **PASS — prompt contract** | Prompt tests assert approved active guidance, at most one step/question, acceptance of Event Manager corrections, and no block on stop, skip, or `[Finish Anyway]`; handler mock tests exercise correction and stopping. No live-model behavior is certified. |
| 6 | Transient reminder isolation | **PASS — local** | Retry tests confirm reminder reinjection and assert the reminder is absent from persisted messages, completion/error payloads, and logs. |
| 7 | Grace under failure | **PASS — local** | Handler tests cover provider retry, cancelled partial streams without persistence, and idempotent replay. UI tests verify a dropped stream preserves the draft and request ID while removing provisional text. |
| 8 | Knowledge accuracy | **PASS — unit tests** | Knowledge tests cover canonical, Hebrew alias, fuzzy, ambiguous, and no-match names, plus full active-treatment insertion. Private Storage access and deployed bundle freshness remain unverified. |
| 9 | Memory and history boundaries | **PARTIAL** | Retrieval tests assert at most three excerpts and the 500-token fallback budget through caller JWT. UI tests cover per-entry edit/delete and erase-all. The atomic generation-attempt RPC is implemented locally but its migration and concurrency behavior remain unverified in staging; actual cross-owner data denial also needs live RLS tests. |
| 10 | Inline image safety | **PASS — local tests** | Tests cover all eleven approved names, inert unknown/path/URL tokens, markup-like text, and alt-text fallback for a missing asset. |

### Pre-flight results

- `npx vitest run src/companion`: **8 files, 55 tests passed** (2026-12-10 follow-up).
- Workspace `npm run depcruise --workspaces --if-present`: **0 violations** in `pic-engine` (76 modules, 215 dependencies) and `pic-web` (844 modules, 1,988 dependencies).
- `npm run build`: **passed**; 2,754 modules transformed. The generated browser JavaScript contains no `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `service_role`, Anthropic endpoint, or server-module reference; no `knowledge.json` is in the build output.
- Workspace `npm run typecheck` passed. The requested package-wide strict variant reports existing `noUncheckedIndexedAccess` errors outside Companion. The previously attempted `npm run ci` cannot start in this Windows environment because `sh` is unavailable; `npm run lint` also fails because multiple `.scratch/w13-*` TypeScript roots confuse ESLint's project-service root selection.
- No staging credentials or deployment access were used. The ticket-07 strict-timestamp migration's applied state, knowledge bundle version/cache refresh, Vercel secrets/allowlist, two-user RLS, public-bucket denial, and E2E result are **unknown**, not inferred as passes. No safety approver is recorded.
- Do not enable tester access until these staging checks pass and the final safety prompt is reviewed and approved.

## Resolution

### Solution Path

- Recorded a pass/partial/fail result for all ten requested gates and reran the Companion tests and dependency-cruiser check.
- Added local regression tests for missing and unconfirmed identity rejection, the prompt's emotional-support hierarchy, and the Event Manager's erase-all memory control. No prompt or knowledge source content was changed.
- Built the browser app and searched generated JavaScript for provider/service-role secrets and server references; none were found.

### Architectural Decisions

- Local mocks and static prompt checks are evidence for code contracts only; they are not a substitute for two-owner RLS, private Storage, Vercel, or deployed E2E verification.
- Closed staging and narrow tester access remain disabled until the safety approver and external gates are recorded.

### Deviations

- No staging deployment, Supabase migration application, Storage request, Vercel setting change, or live LLM call was made because no staging credentials were provided and this ticket requested verification, not deployment.
- Follow-up fixes in the workspace: memory refresh now passes existing JSONB into identity matching; `/api/companion` is routed before the Vercel catch-all; and the daily cap now claims an owner-scoped generation attempt under a per-owner database transaction lock. Apply the new migration and prove concurrent behavior in staging before clearing this gate.
- The 8.12 reference files and user-facing terminology guidance are now present in the workspace; they have not yet been committed or deployed.
- Full `npm run ci` and package-wide strict checking are not green in this environment; see the pre-flight results above.
- Repository `.git` write access is unavailable here, so no atomic `[08]` commit could be created.
