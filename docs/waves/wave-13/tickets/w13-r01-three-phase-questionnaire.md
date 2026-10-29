# W13-R01 — Complete a fresh questionnaire through Listing, Priority, and Rating

**What to build:** The Event Manager completes a fresh questionnaire by listing topics, confirming manual priority, and rating the
ordered list before the actual joint question.

**Blocked by:** None (eligible after implementation authorization).

**Blocking:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)
- [W13-R04](w13-r04-uniform-actions-and-dismissal.md)

**Status:** ready-for-agent
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D1, D2, D3, D5, D10. **Audit coverage:** A1, A3.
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

1. Adopt three presentation phases through the existing composition-owned draft, navigation, and application screens.
2. Keep optional title and new-topic names in Listing, moves in Priority/Rating, and initial polarity/intensity in Rating.
3. Provide controller-level phase guards from the first slice; hiding controls alone is insufficient.
4. Retain current-response values and stable IDs across basic backward/forward navigation and phase reordering.
5. Use the existing complete submission path for fresh Guest and authenticated drafts, then the actual joint question.
6. Adapt existing affected tests and entry helpers so this complete fresh journey lands green.

## Out of scope

Uncommitted-row removal/Undo and the complete answered-list addition journey belong to R02. Exact phase reload restoration belongs
to R03; shared global chrome belongs to R04. Preserve existing safe reload behavior meanwhile.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

Enter two topics without seeing ratings or ordering. Confirm their priority, explicitly rate both, reorder one during Rating, and
submit. Answer No and use the existing sovereign continuation to reach the summary.

## Acceptance criteria

- [ ] **AC-01:** Initial entry shows only the optional title, topic-name fields, Add, and continuation/navigation; no polarity,
  intensity, or manual move controls exist in Listing.
- [ ] **AC-02:** Listing continuation requires at least one nonblank name, preserves duplicate names as distinct IDs, and accepts
  an omitted or whitespace-only title.
- [ ] **AC-03:** Priority displays the compiled names with keyboard Move Up/Down, boundary disabling and a polite position
  announcement; no Add or rating controls are exposed.
- [ ] **AC-04:** Confirming Priority opens inline Rating in the chosen order; each new topic has explicit 1–10 intensity and
  independent polarity, with appropriate endpoint descriptions.
- [ ] **AC-05:** Untouched intensity cannot satisfy submission; choosing polarity does not reset intensity; existing
  re-rating/history retain genuine 0–10 values.
- [ ] **AC-06:** Reordering in Rating preserves exact ID/name/polarity/intensity associations and remains possible without
  returning to Priority.
- [ ] **AC-07:** Basic Back preserves every response and order, performs zero therapeutic writes, and returns Joint -> Rating ->
  Priority -> Listing -> preparation as applicable.
- [ ] **AC-08:** Creation/name edits are accepted only in Listing; move actions only in Priority/Rating. Current and captured
  out-of-phase callbacks cannot mutate the draft.
- [ ] **AC-09:** Phase changes and partial fields create no engine group or provider save. Submission uses the existing complete
  operation, then the real joint answer/finalization path.
- [ ] **AC-10:** Fresh Guest and authenticated flows retain owner/generation checks, pending-operation handling and sovereign No
  continuation.
- [ ] **AC-11:** Existing reload retains supported fields and returns safely to Listing until R03; no unsupported phase location
  is serialized into the old envelope.
- [ ] **AC-12:** Hebrew/English, RTL/LTR, keyboard control and ordinary/reduced motion work; obsolete combined-entry expectations
  are updated without dropping domain assertions.

## Test evidence criteria

- Mounted-application tests traverse the entire fresh flow and inspect public aggregate values and provider write counts.
- Test phase boundaries through both rendered controls and retained action callbacks; assert absence, not merely disabled styling.
- Cover 1/10/untouched intensity, blank title/name, duplicate names, mixed-direction names, polarity change and reordering.
- Run affected submission, creation, navigation, localization, joint-answer, reset and historical-zero regressions.
- Browser proof uses both locales at 320x568 and 1280x720; keyboard Move Up/Down must work without drag support.
- Re-run existing retained-draft cases to prove the temporary safe Listing fallback retains fields and creates no writes.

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

