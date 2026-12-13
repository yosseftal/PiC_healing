# Wave 14 final handoff — Unified Auth and Companion Access UX

**Status:** Complete
**Scope:** `packages/pic-web` plus Wave 14 planning, ticket, and handoff records.

## Closed tickets

- **AUTH-01 — Shared Identity, Sign-In, and Verification Return:** shared Auth Control, verified identity, same-origin
  callback restoration, and offline deterministic Vitest fixtures. Commits: `c4c628b`, `4989cdd`.
- **AUTH-02 — Sign-Out Cleanup and Session Expiry:** synchronous identity suspension, Companion memory cleanup, and
  stale-request suppression. Commit: `865a669`.
- **AUTH-03 — Closed-Staging Denial & Empathetic Access UX:** server `not_allowed` denial screen, direct identity
  actions, shared prompt switch flow, retry/loading states, and route-preserving tests. Commit: the AUTH-03 ticket commit.

## Verification

- `node node_modules/vitest/vitest.mjs run packages/pic-web/src` — 63 files, 605 tests passed.
- Focused Companion and App shell run — 18 tests passed.
- `npx tsc --noEmit -p packages/pic-web/tsconfig.json` — passed.
- `npm run depcruise --workspaces --if-present` — zero dependency violations; 76 `pic-engine` modules and 852
  `pic-web` modules cruised.
- `git diff --check` and max-130-character TypeScript scan — passed.
- Browser UI/client source scan — no `COMPANION_ALLOWED_EMAILS` values or client-side admission decision.
- The first unfiltered test run had one unrelated 5-second timeout in `player-reset.test.tsx` (603/604); the immediate
  full rerun passed all 605 tests.

## Review and architecture

- Spec review: no missing/partial requirements, incorrect behavior, or scope creep found.
- Standards review: no documented-standard violations; one possible duplication in private-state cleanup is an
  intentional boundary safeguard.
- `AuthPromptProvider` lets `AuthControl` register its existing dialog opener. The Companion screen requests that
  dialog only after shared sign-out succeeds. The route hash is untouched.
- The Companion client treats the server's `not_allowed` response as the sole denial signal. Allowlist configuration
  and enforcement remain on the server.
- Deduplication sweep: no engine or adapter was modified by Wave 14; current group/unit normalization routes through
  shared `pic-engine` helpers. No new duplicated port-shaping or normalization logic was introduced.

## Carry-forward

- All Wave 14 tickets are complete. No external/manual verification remains for this wave.
- Existing remote Supabase integration tests remain separate from the local unfiltered Vitest gate as documented in
  `docs/testing/supabase-remote-testing.md`.
- No changes were made to server admission policy, database, persistent data, engines, or adapters in AUTH-03.
