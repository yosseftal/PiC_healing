# W13-R05 — Keep keyboard context and recover an unavailable summary

**What to build:** The Event Manager can enter and leave blind re-rating without losing focus, distinguish row actions with
assistive technology, and explicitly retry an unavailable summary.

**Blocked by:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)
- [W13-R04](w13-r04-uniform-actions-and-dismissal.md)

**Blocking:**

- [W13-R06](w13-r06-integrated-regression-and-readiness.md)

**Status:** ready-for-agent
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D3, D8, D9. **Audit coverage:** A7, A8, A9.
**Execution gate:** This turn authorizes documentation only. Begin implementation only after a separate suite execution
instruction
and completion of the blockers above. Ready-for-agent describes specification readiness, not completed work.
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

- [ ] **AC-01:** Entering re-rating focuses the topic heading or first enabled rating input once ready, rather than leaving focus
  on BODY.
- [ ] **AC-02:** Cancel and successful save restore focus to the invoking topic's re-rating action; a missing target falls back to
  the summary heading.
- [ ] **AC-03:** Focus restoration respects async loading, owner/generation replacement, active dialogs and inactive panels.
- [ ] **AC-04:** Move, remove, Undo and re-rate controls have localized topic/position context, including duplicate-name and
  blank-name fallback.
- [ ] **AC-05:** Validation and endpoint text are programmatically associated with their inputs; reorder and recovery
  announcements disclose no hidden historical rating.
- [ ] **AC-06:** Disabled status is localized in Hebrew and English; no hardcoded English Unavailable suffix remains and action
  bounds remain stable.
- [ ] **AC-07:** Initial summary loading, ready and unavailable states are distinct. Unavailable shows a localized explanation,
  explicit Retry and available Back.
- [ ] **AC-08:** Summary Retry is read-only, succeeds when the source recovers, and never replays rate, membership, finalize or
  Finish operations.
- [ ] **AC-09:** Late reads and retry callbacks from a replaced owner/inquiry cannot display or mutate stale data.
- [ ] **AC-10:** Post-save summary refresh recovery retains a confirmed rating and retries refresh without rating a second time.
- [ ] **AC-11:** Blind input has no automatic historical polarity/intensity disclosure; genuine prior zero is available only after
  explicit Reveal.
- [ ] **AC-12:** Keyboard-only journeys through phases, help, removal/Undo, reordering and re-rating work in both directions and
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

- [ ] The demonstration works and every AC above has concrete evidence in Resolution.
- [ ] Targeted unit/integration and browser tests pass on the final diff, alongside typecheck, lint and dependency checks.
- [ ] Changed behavior is tested within this slice; essential test migration is not deferred to R06.
- [ ] Existing public contracts and safety assertions remain intact; no unsupported cross-package edits are present.
- [ ] Shared composition, navigation, frame and message modules have coordinated ownership; prerequisite changes are integrated.
- [ ] Commands, revision, environment, failures, reruns, skips and manual/remote limits are recorded accurately.
- [ ] The ticket and indexes reflect actual completion; unresolved required checks prevent a false closed status.

## Resolution

**Implementation:** Not started.
**Evidence:** None from this documentation-generation turn.
**AC evidence:** Record each AC ID with its test/manual result and command.
**Decisions and deviations:** Record final behavior and any authorized scope deviation.
**Remaining verification:** Record every unresolved environment, remote or manual gate.

