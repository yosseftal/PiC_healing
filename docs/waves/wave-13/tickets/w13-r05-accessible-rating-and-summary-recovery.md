# W13-R05 — Keep keyboard context and recover an unavailable summary

**What to build:** The Event Manager can enter and leave blind re-rating without losing focus, distinguish row actions with
assistive technology, and explicitly retry an unavailable summary.

**Blocked by:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)
- [W13-R04](w13-r04-uniform-actions-and-dismissal.md)

**Blocking:**

- [W13-R06](w13-r06-integrated-regression-and-readiness.md)

**Status:** done — closed for authorized local implementation scope
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D3, D8, D9. **Audit coverage:** A7, A8, A9.
**Execution gate:** Implementation is authorized by the current user parallel charter.
Honor functional prerequisites and the current local-only verification scope; record remote gates as unresolved.
**Baseline:** `6152e16`; original W13-01 through W13-09 are completed prerequisites, not tickets to reopen.

## Scope and boundaries

Implementation, styles, fixtures and test edits stay strictly inside `packages/pic-web`.
Only this ticket's Resolution and the refinement specification/indexes may be updated outside that package.
Do not edit `packages/pic-engine`, adapters, their tests, migrations, seeds, root dependencies or lockfiles.
Use the existing public engine/composition seams. If a required capability is absent, report the bounded contract gap;
do not bypass the Seam or expand scope without explicit authorization.

1. Integrate deliberate focus entry/return for the existing single-topic blind re-rating surface.
2. Apply contextual accessible row names and consistent validation/live-status relationships across the refined phases.
3. Replace the hardcoded disabled English suffix with localized stable-layout status presentation.
4. Expose distinct initial summary loading/ready/unavailable states and a read-only Retry action.
5. Preserve blind disclosure, already-committed rating refresh recovery, owner isolation and stale-read rejection.
6. Complete keyboard behavior across removal/Undo, reordering, help and phase navigation using the shared frame.

## Out of scope

No clinical copy changes, bulk re-rating, initial-range changes to historical ratings, general retry framework, domain-state
duplication, or persistence API changes.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

Using only the keyboard, enter a topic's re-rating view and cancel, then repeat and save. Focus stays with that topic. With
duplicate topic names, identify each move action by its name and position. Inject a summary-read failure and retry without any
therapeutic mutation.

## Acceptance criteria

- [x] **AC-01:** Entering re-rating focuses the topic heading or first enabled rating input once ready, rather than leaving focus
  on BODY.
- [x] **AC-02:** Cancel and successful save restore focus to the invoking topic's re-rating action; a missing target falls back to
  the summary heading.
- [x] **AC-03:** Focus restoration respects async loading, owner/generation replacement, active dialogs and inactive panels.
- [x] **AC-04:** Move, remove, Undo and re-rate controls have localized topic/position context, including duplicate-name and
  blank-name fallback.
- [x] **AC-05:** Validation and endpoint text are programmatically associated with their inputs; reorder and recovery
  announcements disclose no hidden historical rating.
- [x] **AC-06:** Disabled status is localized in Hebrew and English; no hardcoded English Unavailable suffix remains and action
  bounds remain stable.
- [x] **AC-07:** Initial summary loading, ready and unavailable states are distinct. Unavailable shows a localized explanation,
  explicit Retry and available Back.
- [x] **AC-08:** Summary Retry is read-only, succeeds when the source recovers, and never replays rate, membership, finalize or
  Finish operations.
- [x] **AC-09:** Late reads and retry callbacks from a replaced owner/inquiry cannot display or mutate stale data.
- [x] **AC-10:** Post-save summary refresh recovery retains a confirmed rating and retries refresh without rating a second time.
- [x] **AC-11:** Blind input has no automatic historical polarity/intensity disclosure; genuine prior zero is available only after
  explicit Reveal.
- [x] **AC-12:** Keyboard-only journeys through phases, help, removal/Undo, reordering and re-rating work in both directions and
  motion preferences.

## Test evidence criteria

- Reproduce focus-on-BODY at re-rating entry/cancel and assert the corrected active element in a real browser.
- Test save success, cancellation, failed read, pending rating save, owner change and removed focus targets.
- Assert accessible names distinguish duplicate topics by position and remain correct after reordering.
- Use separate initial-read-failure and post-save-refresh-failure cases; assert provider mutation counts remain unchanged on read
retries.
- Run blind-rating, summary presentation, identity/reset, shared action and questionnaire keyboard regressions.
- Record browser evidence for both languages, narrow/wide layouts and ordinary/reduced motion; native assistive checks remain
distinct.

Prefer mounted-application behavior with real providers and public engine actions over component-internal assertions.
Preserve exact IDs, field values, answer validity, order and write counts in regression evidence.
Use controller-level probes only for stale callbacks, envelope validation or failure injection that cannot be reached reliably
through the main application seam. A passing snapshot alone does not prove keyboard or mutation safety.

## Definition of Done

- [x] The demonstration works and every AC above has concrete evidence in Resolution.
- [x] Targeted unit/integration and browser tests pass on the final diff, alongside typecheck, lint and dependency checks.
- [x] Changed behavior is tested within this slice; essential test migration is not deferred to R06.
- [x] Existing public contracts and safety assertions remain intact; no unsupported cross-package edits are present.
- [x] Shared composition, navigation, frame and message modules have coordinated ownership; prerequisite changes are integrated.
- [x] Commands, revision, environment, failures, reruns, skips and manual/remote limits are recorded accurately.
- [x] The ticket and indexes reflect actual completion; unresolved required checks prevent a false closed status.

## Resolution

**Implementation:** Completed in the isolated R05 checkout, based on `e1df4b8`, 2026-10-30.
The orchestrator reviewed the branch handoff, integrated it and closed the authorized local implementation scope.
The atomic implementation commit uses the subject `[W13-R05] Preserve rating focus and recover summary reads`.

Re-rating focuses the loaded topic heading and returns to that topic's action after cancellation or successful save.
A missing action, including an unavailable summary, falls back to the summary heading. Focus observes action identity,
owner/inquiry replacement, pending loading, active dialogs and hidden/inert panels. R04 Finish invoker capture is unchanged.
Move/remove/Undo/re-rate names include localized topic and position context, with an unnamed-topic fallback and Unicode
isolation for literal inserts. Existing navigation identities remain unchanged. Current rating endpoints are associated
with the intensity input; no prior dimension is used as input or live-status content.

Initial summary reads now distinguish loading, ready and unavailable. Retry calls only the public group read.
Confirmed ratings expose a localized Refresh summary action and retain their exactly-once write guard.
Ordinary superseded reads are discarded; a superseded required refresh rejects so it cannot clear confirmed-rating recovery.
No engine, adapter, SQL, seed, dependency, lockfile, persistence API or generic retry-framework changes were made.

### AC evidence

All rows describe automated local evidence; native assistive and physical-device checks remain distinct below.
Test files are under `packages/pic-web`; named suites were run by the commands below.

| AC | Evidence |
| --- | --- |
| AC-01 | `summary-presentation` unit/browser: ready heading focus; four keyboard locale/layout/motion cases. |
| AC-02 | Same suites: cancel/save return to the invoking topic; missing topic and unavailable-summary heading fallbacks. |
| AC-03 | Mounted tests: delayed load, pending save, dialog containment, inert panel and replaced action scope. |
| AC-04 | `questionnaire-phases`: exact Hebrew/English duplicate and blank names, Undo, stable IDs and reordered positions. |
| AC-05 | Initial validation/endpoint regressions retained; blind endpoints associated; announcements contain no history. |
| AC-06 | R04 localized/native disabled semantics retained; four `uniform-actions` geometry cases pass within 1 CSS pixel. |
| AC-07 | Separate loading/unavailable/ready mounted and bilingual browser cases; explicit Retry and enabled Back. |
| AC-08 | Read-retry tests preserve the aggregate, zero provider saves/ratings and unchanged mutation counters. |
| AC-09 | Late owner/provider/inquiry callbacks and older reads cannot replace the current summary or replay old Retry. |
| AC-10 | Confirmed refresh failure and required-read/remount race retain recovery; successful Retry still rates once. |
| AC-11 | Real prior zero stays absent until explicit Reveal; no prefill, adjacent history or automatic disclosure. |
| AC-12 | Keyboard phases/help/removal/Undo/reorder/re-rating in Hebrew/English, narrow/wide and reduced/ordinary motion. |

### Verification and commands

Final frozen source: **49 files, 513 local tests passed, 5 embedded remote tests filtered/skipped** in 161.89 seconds.
Log: `.scratch/r05-renewed-local.log`. Targeted summary/phase suites passed **33 tests** after the review correction.

```powershell
node node_modules/vitest/vitest.mjs run packages/pic-web/src `
  --exclude "**/*.remote.test.*" --exclude "**/happy-path-e2e.test.tsx" `
  --testNamePattern "^(?!.*promote path remote integration)" --maxWorkers=2
```

Final frozen Chromium gate: **46/46 passed**, no retries, in 1.9 minutes.
Log/output: `.scratch/r05-reviewed-browser.log` and `.scratch/r05-reviewed-browser/`.
The orchestrator serialized browser ports 4173/4174; all runtime, fixtures and test sources stayed frozen during each run.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='C:/Users/benda/AppData/Local/ms-playwright'
$env:VITE_SUPABASE_URL='https://fixture.invalid'
$env:VITE_SUPABASE_ANON_KEY='fixture-public-key'
node ../../node_modules/@playwright/test/cli.js test `
  tests/summary-presentation.browser.test.ts tests/questionnaire.browser.test.ts `
  tests/durable-priority.browser.test.ts tests/uniform-actions.browser.test.ts `
  tests/w13-integrated-journeys.browser.test.ts tests/questionnaire-navigation.browser.test.ts `
  tests/membership-revision.browser.test.ts tests/returning-identity.browser.test.ts `
  tests/inquiry-reset.browser.test.ts tests/uniform-dismissal.browser.test.ts `
  --workers=2 --output ../../.scratch/r05-reviewed-browser
```

The browser command ran from `packages/pic-web`; local/statics ran from the checkout root.
`npm run typecheck`, `npm run lint` and `npm run depcruise --workspaces --if-present` passed on final source.
Logs: `.scratch/r05-reviewed-{typecheck,lint,depcruise}.log`.
`git diff --check` passes; all changed TypeScript/TSX/CSS source lines are at most 130 characters.

### Red/green, review and earlier failures

- Initial-read Retry red: 1 failed; green: 1 passed. Focus red: 1 unit and 1 real-browser failure;
  green: 1 unit and all 4 bilingual layout/motion browser cases.
- Contextual-name red: 2 failed; green: 2 passed. An initial harness attempt needed its destination awaited first.
- Blind endpoint association red: 1 failed; green: 1 passed.
  Unavailable-summary focus fallback red: 1 failed/1 passed; green: 2 passed.
- An intermediate targeted run had three stale expected strings; corrected expectations passed without dropping assertions.
- Independent Standards review reported zero findings. Spec review found the superseded-required-refresh race (AC-10).
  Its mounted remount/public-read regression failed first, then passed after the bounded fix; Spec re-review accepted it.
- First broad local gate passed 512 tests before the review's additional regression was added.
  First browser gate passed 41/46. Its five failures were two nondeterministic initial-read fixtures, two outdated dialog-shell
  overflow assertions and one keyboard Back admission race. The source-read fixture now controls provider availability
  independently of startup reads. Existing identity tests assert the shell bounds/hidden overflow and inner scrolling body;
  keyboard Back waits until enabled before focus/Enter. Exact draft, identity-read and therapeutic-write assertions remain.
- A reviewed full-local run crossed the quota pause (28,716.58 seconds), produced worker timeouts and cascading failures
  (480 passed, 15 failed, 5 skipped, one worker error; 48 files reached). Its log is preserved at
  `.scratch/r05-reviewed-local.log`. The unchanged renewed run passed all 513 local tests and all 49 files.
- Initial sandboxed Vitest execution hit Windows temporary-cache `EPERM` before running tests. Authorized escalated local
  node execution resolved cache access. No dependencies were installed, real credentials copied or remote auth suites run.

**Decisions and deviations:** Only public mounted/provider/controller seams were used. Controller owner/callback probes are
limited to deterministic failure/stale-access scenarios. R03 recovery envelopes/navigation remain independently owned.
Existing browser/unit selectors were migrated to contextual names while retaining their domain assertions.

**Remaining verification:** R06 convergence; deferred remote/network authentication and external-service
integration; native screen-reader and physical keyboard/device QA. Existing practical-guide verified-copy/transcript and
manual-QA exceptions remain unresolved. This local implementation does not certify remote integration or product readiness.


**Root integration:** Reviewed and integrated on main at e8bc5b6 (R03) and e0c22fb (R05).
R06 now owns assembled verification; deferred remote/manual requirements remain open as stated above.
