# W13-R02 — Revisit the list, undo accidental rows, and add to answered groups safely

**What to build:** The Event Manager can backtrack without losing responses, remove or undo an accidental uncommitted row, and add
forgotten topics through Listing, including after a joint answer.

**Blocked by:**

- [W13-R01](w13-r01-three-phase-questionnaire.md)

**Blocking:**

- [W13-R03](w13-r03-phase-recovery-and-migration.md)
- [W13-R05](w13-r05-accessible-rating-and-summary-recovery.md)

**Status:** done — closed for the authorized local implementation scope.
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D2, D3, D4, D5. **Audit coverage:** A2, A3.
**Execution gate:** Implementation is authorized by the current user parallel charter.
Honor functional prerequisites and the current local-only verification scope; record remote gates as unresolved.
**Baseline:** `6152e16`; original W13-01 through W13-09 are completed prerequisites, not tickets to reopen.

## Scope and boundaries

Implementation, styles, fixtures and test edits stay strictly inside `packages/pic-web`.
Only this ticket's Resolution and the refinement specification/indexes may be updated outside that package.
Do not edit `packages/pic-engine`, adapters, their tests, migrations, seeds, root dependencies or lockfiles.
Use the existing public engine/composition seams. If a required capability is absent, report the bounded contract gap;
do not bypass the Seam or expand scope without explicit authorization.

1. Extend the three-phase journey with complete backward addition, uncommitted-row removal and immediate Undo.
2. Integrate the existing secondary edit entry with Listing and the refined phase sequence.
3. Retain new and committed identities, current responses, confirmed membership, logical focus and help-return behavior.
4. Use existing public durable-order and membership-revision actions for answered-group changes.
5. Keep existing committed symptom data immutable in this initial/addition flow and exclude its rating dimensions from
Listing/Priority.
6. Add behavior tests for the complete correction and revision journeys.

## Out of scope

No committed-symptom deletion or rename policy change, multi-topic historical re-rating, new engine operation, adapter change, or
schema change. Versioned exact-phase reload is owned by R03.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

Rate two topics, return to Listing, add and remove an accidental row, Undo it, then remove it again. Add the intended topic,
reconfirm Priority, rate only that addition, and continue. Repeat from a previously answered group and provide a fresh No without
losing the prior group on a failed commit.

## Acceptance criteria

- [x] **AC-01:** Rating -> Priority -> Listing retains all IDs, names, manual order and current response values; Back never
  resets, submits, finalizes or alters use counts.
- [x] **AC-02:** Adding a forgotten topic requires Listing. Help, summary edit entries and stale handlers cannot create an item in
  another phase.
- [x] **AC-03:** Listing permits explicit removal of an uncommitted row, including blank rows, while preserving every other row
  unchanged.
- [x] **AC-04:** Immediate Undo restores the removed row's original ID, values and position within the active draft; removal/Undo
  never deletes persisted data.
- [x] **AC-05:** Removing the last uncommitted topic of a fresh list leaves Listing with Add available and a clear minimum-list
  explanation.
- [x] **AC-06:** Removal and Undo place focus predictably on the adjacent row, restored row or Add. Adding focuses the new name
  input.
- [x] **AC-07:** Changing pending membership clears only its Priority confirmation and any provisional answer for that pending
  membership; forward submission requires reconfirmation.
- [x] **AC-08:** Reordering in Rating preserves values and does not invalidate the unchanged membership's joint answer.
- [x] **AC-09:** Returning to an answered list preserves committed IDs/ratings; names are shown without prior rating dimensions
  before Rating, and committed rows have no initial-rating inputs.
- [x] **AC-10:** Addition to an answered Yes or No list requires a fresh actual answer for the latest complete membership, using
  the existing atomic membership revision action.
- [x] **AC-11:** Failed or conflicting membership submission retains the staged additions and original committed aggregate; retry
  does not duplicate topics or rewrite prior history.
- [x] **AC-12:** A fresh No keeps the existing advisory/finalize-anyway path; pure reorder persists priority without requesting a
  new joint answer.
- [x] **AC-13:** Language/help round trips and stale owner/generation callbacks preserve or reject work appropriately; no
  cross-owner visibility or mutation is introduced.

## Test evidence criteria

- Mounted journeys assert exact retained field snapshots after Back, addition, removal, Undo, help and locale changes.
- Reproduce the audit's valid row -> accidental Add -> Finish blockage and prove removal resolves it without fabricated input.
- Test duplicate-name removal by stable ID, restored position, last-row handling and callback rejection outside Listing.
- Exercise answered Yes and No -> addition -> fresh answer, pure reorder, lost response, revision conflict and retry counts.
- Use existing local public-engine/provider seams and browser membership-revision/durable-priority fixtures.
- Browser evidence covers keyboard focus and RTL/LTR corrections from Rating through Listing and back to the joint question.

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

**Implementation:** Completed and independently reviewed for the authorized local scope.
Listing now removes only uncommitted IDs and immediately restores the
same row and position on Undo. Focus follows the adjacent or restored row, or Add. A membership conflict introducing a
different membership returns to Priority and clears the stale write-recovery flag after explicit review. The v1 web
envelope accepts an empty row array so removing the last row retains a truthful recoverable draft; R03 still owns v2.

**AC evidence:**

- AC-01: phase suite retains exact rows through Back; bilingual Chromium checks retained rating and zero writes before submit.
- AC-02: phase suite rejects captured out-of-phase/stale Add; summary edit and addition are covered by submission journeys.
- AC-03–04: mounted blank and duplicate-name correction tests check removal by ID and exact restored position and values.
- AC-05: mounted last-row test checks Add focus, minimum explanation and empty v1 storage.
- AC-06: mounted and Hebrew/English Chromium correction tests check adjacent, restored and added input focus.
- AC-07: phase traversal requires Priority after Listing membership changes; changed-membership conflict test confirms Priority.
- AC-08: phase/submission suites retain rating values through reordering and preserve committed joint answers on pure reorder.
- AC-09: submission historical-zero test checks immutable committed row and hidden dimensions.
- AC-10: submission and bilingual Guest browser journeys require a fresh actual answer after addition.
- AC-11: submission suite checks frozen failed/lost responses, conflict review and retry without duplicate additions.
- AC-12: submission suite covers fresh No advisory and pure reorder without a new answer.
- AC-13: local help/locale, owner/generation, remount Undo and independent reviews pass.

Independent Standards and Spec axes rechecked the correction with no remaining findings; downstream gates remain separate.

**Independent review correction:** An old renewed-answer callback could commit after returning to Listing and changing
membership. The mounted/probe test reproduced this for removal and Undo; an Add case also checks rejection. Captured
answer and edit-entry callbacks now require their original phase epoch, and membership changes clear provisional review.
Frozen retry closures remain available through fresh recovery handlers. Undo availability and the removed row now share
the questionnaire store, so a transient remount retains the control and the exact row. The existing retry and renewed
answer suite and new stale-callback cases are included in the final local rerun.
The three stale-callback cases passed and the targeted phase/submission/reload suites passed 49 tests. A final strict
local rerun on frozen source passed 49 files, 495 tests, with 5 embedded remote cases filtered. An intermediate full run
overlapped edits and failed the remount test while loading mixed source; it is not final product evidence. Typecheck and
lint also passed, and no additional browser suite was run for this controller correction.

**Local verification:** The three targeted suites initially passed 45 tests; after the conflict change a test exposed a
real stale recovery flag, fixed and individually rerun green. A new duplicate test initially raced the welcome transition,
then passed after waiting for the input. Final targeted suites passed 46 tests, and the phase suite passed 10 after
adding stale removal and Undo assertions. The local suite with remote describe excluded passed 49 files, 491 tests,
5 skipped. The first full command also included the embedded remote `promote path remote integration` describe and failed
its missing-configuration check; no remote credentials or network were used. Chromium correction tests passed 2/2 in
Hebrew and English; the first launch from the repository root failed because browser setup requires the web package cwd.
Six membership and durable-priority Chromium cases passed using synthetic public configuration and intercepted transport,
including frozen retry payloads, membership counts, preserved history and one Finish effect. An initial run without that
configuration passed two Guest cases and failed four at the sign-in gate. Typecheck, lint and dependency checks passed
on the final implementation.

**Commands:** `node node_modules/vitest/vitest.mjs run packages/pic-web/src --exclude "**/*.remote.test.*"
--exclude "**/happy-path-e2e.test.tsx" -t "^(?!.*promote path remote integration)" --maxWorkers=2`; targeted Vitest
files `questionnaire-phases`, `questionnaire-submission`, `questionnaire-reload`; Playwright from `packages/pic-web`
using installed browsers and fresh ignored output; `npm run typecheck`, `npm run lint`, `npm run depcruise --workspaces
--if-present`. Windows Vite cache rename required elevated local execution.

**Remaining verification:** Root performs independent review and convergence with R04 footer/messages. Integrated coverage,
remote authentication/integration,
physical/native QA and existing practical-guide exception remain unresolved; this draft does not close the ticket.


**Main integration:** Worktree commits `7e84929` and `ac4d76c` are integrated as `77e355e` and `6392e31`.
Root reran the strict local suite on main: **49 files / 495 passed, 5 remote cases filtered**, 137.55s, exit 0.
Root typecheck passed. Root lint passed with `--ignore-pattern ".scratch/**"` to exclude isolated worktree copies;
the unqualified lint attempt scanned those copies and failed configuration discovery, not product rules.
Web dependency check passed: 809 modules / 1904 dependencies, zero violations.
Final Standards review: prior duplicated Undo-availability heuristic resolved, no documented breaches.
Final Spec review: stale renewed-answer P2 closed, no remaining findings; frozen recovery retry identity preserved.
Integrated local log: `.scratch/r02-integrated-local-1793307387499.log`.

R02/R04 main convergence is recorded in the [combined verification](../audits/w13-r02-r04-verification-and-review.md).
