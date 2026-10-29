# W13-R02 — Revisit the list, undo accidental rows, and add to answered groups safely

**What to build:** The Event Manager can backtrack without losing responses, remove or undo an accidental uncommitted row, and add
forgotten topics through Listing, including after a joint answer.

**Blocked by:**

- [W13-R01](w13-r01-three-phase-questionnaire.md)

**Blocking:**

- [W13-R03](w13-r03-phase-recovery-and-migration.md)
- [W13-R05](w13-r05-accessible-rating-and-summary-recovery.md)

**Status:** ready-for-agent
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D2, D3, D4, D5. **Audit coverage:** A2, A3.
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

- [ ] **AC-01:** Rating -> Priority -> Listing retains all IDs, names, manual order and current response values; Back never
  resets, submits, finalizes or alters use counts.
- [ ] **AC-02:** Adding a forgotten topic requires Listing. Help, summary edit entries and stale handlers cannot create an item in
  another phase.
- [ ] **AC-03:** Listing permits explicit removal of an uncommitted row, including blank rows, while preserving every other row
  unchanged.
- [ ] **AC-04:** Immediate Undo restores the removed row's original ID, values and position within the active draft; removal/Undo
  never deletes persisted data.
- [ ] **AC-05:** Removing the last uncommitted topic of a fresh list leaves Listing with Add available and a clear minimum-list
  explanation.
- [ ] **AC-06:** Removal and Undo place focus predictably on the adjacent row, restored row or Add. Adding focuses the new name
  input.
- [ ] **AC-07:** Changing pending membership clears only its Priority confirmation and any provisional answer for that pending
  membership; forward submission requires reconfirmation.
- [ ] **AC-08:** Reordering in Rating preserves values and does not invalidate the unchanged membership's joint answer.
- [ ] **AC-09:** Returning to an answered list preserves committed IDs/ratings; names are shown without prior rating dimensions
  before Rating, and committed rows have no initial-rating inputs.
- [ ] **AC-10:** Addition to an answered Yes or No list requires a fresh actual answer for the latest complete membership, using
  the existing atomic membership revision action.
- [ ] **AC-11:** Failed or conflicting membership submission retains the staged additions and original committed aggregate; retry
  does not duplicate topics or rewrite prior history.
- [ ] **AC-12:** A fresh No keeps the existing advisory/finalize-anyway path; pure reorder persists priority without requesting a
  new joint answer.
- [ ] **AC-13:** Language/help round trips and stale owner/generation callbacks preserve or reject work appropriately; no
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

