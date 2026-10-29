# W13-R04 — Use predictable navigation, continuation, and overlay dismissal across screens

**What to build:** The Event Manager encounters Back, continuation, and Close in stable shared slots, with consistent visual
treatment and non-destructive dismissal throughout the inquiry.

**Blocked by:**

- [W13-R01](w13-r01-three-phase-questionnaire.md)

**Blocking:**

- [W13-R05](w13-r05-accessible-rating-and-summary-recovery.md)

**Status:** ready-for-agent
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D7, D8. **Audit coverage:** A5, A6.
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

1. Expand shared frame/action primitives beside existing callers, then migrate affected screens within this ticket.
2. Adopt stable Back and footer primary/secondary slots in the refined questionnaire and other applicable Wave 13 screens.
3. Move joint question/advisory actions out of scrolling content into the shared footer without changing their semantics.
4. Unify welcome, guide/preparation, summary/re-rating, picker, completion/recovery and applicable Player visual variants.
5. Use consistent overlay-header Close controls for utilities and the Persistence Gate, with safe dismissal semantics.
6. Retain one viewport, internal content scrolling, safe areas, RTL mirroring and reduced-motion behavior.

## Out of scope

No Player Back/Next controls, Navigation Tree redesign, invented workflow actions, auth policy changes, discard-policy changes, or
changes to Finish Anyway availability. Semantic row-label and re-rating focus fixes are R05.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

Navigate Listing -> Priority -> Rating -> joint No/advisory -> summary, then open help and return. The recurring slots remain in
place. Open and close both utilities and the Persistence Gate, retaining work and returning focus to the invoker.

## Acceptance criteria

- [ ] **AC-01:** A single shared contract defines Back, primary, secondary, Close, responsive slot sizes and visual states;
  individual screens no longer choose recurring-action geometry independently.
- [ ] **AC-02:** Back/guide Return uses the top inline-start slot. An absent action reserves its space without creating an inert
  focus target.
- [ ] **AC-03:** Primary continuation remains in the reserved footer outside scrolling content, with identical slot bounds when
  the secondary action is absent or present.
- [ ] **AC-04:** Compact layouts reserve secondary-above-primary rows; wider layouts reserve secondary/primary columns with
  primary at inline-end.
- [ ] **AC-05:** Each adopted control has at least 48x48 CSS-pixel hit area; Back and Close dimensions are shared across
  applicable screens.
- [ ] **AC-06:** Both languages and long supported labels fit without clipping. Enlarged text uses a consistent responsive layout
  rather than truncating essential labels.
- [ ] **AC-07:** Primary/secondary/quiet/focus/hover/pending/disabled variants are shared; state feedback does not move or resize
  recurring actions.
- [ ] **AC-08:** Joint Yes/No and advisory continuation retain their meanings and sovereign No path while using the shared footer.
- [ ] **AC-09:** Welcome, guide/preparation, questionnaire phases, summary/re-rating, picker, completion and recovery adopt the
  applicable contract.
- [ ] **AC-10:** Utility and Persistence Gate Close/Escape dismiss without submitting or discarding work; focus returns to the
  valid invoker and modal containment remains intact.
- [ ] **AC-11:** Pending operations and reset confirmations retain existing close/settlement safeguards; Close is never
  implemented as Continue without saving.
- [ ] **AC-12:** One 100dvh viewport, internal card/table scrolling, safe-area insets, RTL mirroring and ordinary/reduced motion
  remain valid.
- [ ] **AC-13:** Player Navigation Tree, terminal response and Finish/Finish Anyway availability are unchanged; visual reuse
  introduces no forbidden navigation.

## Test evidence criteria

- Browser geometry checks compare matched Back/primary/Close slots within 1 CSS pixel across adopted screens.
- Cover Hebrew/English at 320x568 and 1280x720, one/two/no actions, long labels, disabled/pending states and enlarged text.
- Assert document containment and internal scrolling with long questionnaire/help/summary content.
- Keyboard tests cover modal Tab containment, Escape/Close, restored focus, busy guards and reset cancellation.
- Run shared frame/action/drawer, education, questionnaire, summary, completion, Player and gate regressions.
- Use mounted completion/recovery fixtures plus production Guest journeys; retain review screenshots as supporting evidence.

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

