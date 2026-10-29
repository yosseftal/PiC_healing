# W13-R parallel checkpoint — R02/R04 closed

**Date:** 2026-10-29 (Asia/Jerusalem). **Verified revision:** cae193d; runtime merge: 3e436ca.
**Status:** R01/R02/R04 closed for the authorized local implementation scope.
**Next frontier:** R03 and R05 can run in parallel; R06 follows their convergence.

## Completed work

R02 supports Listing-only corrections, uncommitted-row removal, immediate Undo with the same ID/value/position,
and renewed-answer safety. Old callbacks cannot commit revised membership after removal/Undo. The controller owns
Undo availability across remounts. Frozen retries, committed rating history and actual No sovereignty remain intact.

R04 shares reserved Back/footer/Close geometry, 48px controls, compact/wide slots, and adopted screen action variants.
Close/Escape preserve work and existing busy/reset safeguards. Gate focus captures the actual Finish/Finish Anyway/retry
element before awaiting; owner or inquiry-generation changes invalidate that UI-only capture slot.
The manual footer conflict retains R02's Add focus ref and native external-form submission.

## Source and verification

- R02 source 7e84929/ac4d76c; main 77e355e/6392e31; local closure 23861c4.
- R04 source 5d77a79; main runtime integration 3e436ca; test-only wait repair cae193d.
- Final main mounted/unit suite: 49 files, 498 passed, 5 embedded remote cases filtered; 100.81s, exit 0.
- Main Chromium convergence: 40/40 passed, 1.3m, on the same runtime.
- R04 branch final focused browser evidence: 8 repeated dismissal cases and 28 affected safety/journey cases pass.
- Root typecheck, lint and dependency checks pass; engine 76/215 and web 812/1918, zero violations.
- Both independent review axes, final focus context, footer bridge and test-only repair are clear.

Read the [combined evidence](../audits/w13-r02-r04-verification-and-review.md),
[R02 Resolution](../tickets/w13-r02-reversible-editing-and-additions.md) and
[R04 Resolution](../tickets/w13-r04-uniform-actions-and-dismissal.md) for AC mapping and failed/rerun history.
Do not describe earlier 74/78 browser runs or the first main 495/3-failure run as green.

## Current execution authority

The user's parallel implementation authorization persists. Do not repeat a green-light request.
Local-only verification also persists: remote authentication/integration remains deferred and unresolved.
Filename exclusions alone miss five remote cases embedded in promote-path.test.ts; filter its describe too.
R01's earlier 494-pass scope label was corrected to 489 local plus five embedded remote cases.
No fresh full-root npm test or full-global final Chromium readiness result is claimed.
Physical/native screen-reader/device checks and the original practical-copy exception remain open.

Strict local command, from the actual nested repository root:

```powershell
$rLocalArgs = @(
  'node_modules/vitest/vitest.mjs', 'run', 'packages/pic-web/src',
  '--exclude', '**/*.remote.test.*', '--exclude', '**/happy-path-e2e.test.tsx',
  '--testNamePattern', '^(?!.*promote path remote integration)', '--maxWorkers=2'
)
node @rLocalArgs
npm run typecheck
npm run lint -- --ignore-pattern '.scratch/**'
npm run depcruise --workspaces --if-present
```

Lint excludes the isolated checkout copies, not main source; do not change lint rules or root configuration.
Local Vite cache/loopback execution needs the established Windows escalation; do not disable TLS or install dependencies.
Browser fixtures use installed Chromium with synthetic public configuration and intercepted Auth/REST transport:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='C:/Users/benda/AppData/Local/ms-playwright'
$env:VITE_SUPABASE_URL='https://fixture.invalid'
$env:VITE_SUPABASE_ANON_KEY='fixture-public-key'
```

Run browser scripts from packages/pic-web, use fresh ignored output directories and serialize ports 4173/4174.
Never copy .env.local or real credentials into isolated worktrees. Freeze source during final gates.

## Resume in parallel

Read AGENTS, the Master Wave Index, Wave 13 index, current spec, seam map, ownership ledger and each active ticket/brief.
Start fresh isolated agent contexts and checkouts from the verified main state, not an old branch snapshot.

- Branch A: [R03](../tickets/w13-r03-phase-recovery-and-migration.md) owns v2 recovery/migration and retained phase/help/focus.
- Branch B: [R05](../tickets/w13-r05-accessible-rating-and-summary-recovery.md) owns naming/focus and summary read-only Retry.
- R05's R02/R04 acceptance dependencies are now satisfied. Preserve the new controller-owned Undo and Gate focus context.
- Then [R06](../tickets/w13-r06-integrated-regression-and-readiness.md) runs integrated bilingual regression/readiness.

Existing worktrees remain recoverable, clean at their recorded source commits:

- .scratch/w13-r02 at ac4d76c.
- .scratch/w13-r04 at 5d77a79; recoverable logs in its .scratch/r04-evidence/.

These older branch snapshots do not include the full main merge. Explicitly select the actual nested repository
PiC_healing as every shell's workdir. Workspace aliases for isolated dependencies must target that checkout's packages.
All code/tests stay inside packages/pic-web; no engine/adapter/SQL/seed/dependency edits.

The orchestrator stops here under the requested context-safety protocol. No R03/R05 agent or browser process remains active.
