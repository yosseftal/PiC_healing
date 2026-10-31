# W13-R06 — Verify the assembled refinement journey and publish its readiness evidence

**What to build:** The Event Manager's complete refined journey is demonstrated across languages, reload/recovery, additions,
promotion, and sovereign completion, with a truthful release-readiness record.

**Blocked by:**

- [W13-R03](w13-r03-phase-recovery-and-migration.md)
- [W13-R05](w13-r05-accessible-rating-and-summary-recovery.md)

**Blocking:** None; final refinement verification.

**Status:** in-progress — assembled local verification; overall readiness withheld
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D1–D10 and Testing Decisions. **Audit coverage:** A10 and integrated A1–A9.
**Execution gate:** Implementation is authorized by the current user parallel charter.
Honor functional prerequisites and the current local-only verification scope; record remote gates as unresolved.
**Baseline:** `6152e16`; original W13-01 through W13-09 are completed prerequisites, not tickets to reopen.

## Scope and boundaries

Implementation, styles, fixtures and test edits stay strictly inside `packages/pic-web`.
Only this ticket's Resolution and the refinement specification/indexes may be updated outside that package.
Do not edit `packages/pic-engine`, adapters, their tests, migrations, seeds, root dependencies or lockfiles.
Use the existing public engine/composition seams. If a required capability is absent, report the bounded contract gap;
do not bypass the Seam or expand scope without explicit authorization.

1. Extend integrated web journeys and their entry helpers to cover the assembled three-phase workflow.
2. Verify cross-ticket interactions, preserve original domain assertions, and resolve bounded web-only integration defects.
3. Investigate the two audit-observed local test failures without hiding them behind automatic retries or weakened assertions.
4. Run the full root and Chromium verification gates when their existing environment/authorization requirements are met.
5. Record per-criterion evidence, failures, reruns, skips, manual/remote limitations and the final source revision.
6. Update refinement status/index documentation and preserve historical original Wave 13 evidence.

## Out of scope

No engine/adapter test edits, schema changes, unrelated test rewrites, treatment-content changes, practical-guide approval, or
blanket waiver of missing remote/manual evidence.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

In Hebrew and English, list topics, confirm order, rate and reorder, backtrack to add/remove/Undo, reload a supported draft,
answer the actual joint question, re-rate blindly, and complete a Player journey. Exercise a recovery branch and prove that
retries do not duplicate persisted effects.

## Acceptance criteria

- [ ] **AC-01:** The assembled Guest journey and authenticated-entry journey satisfy all three phase boundaries and preserve exact
  ID-to-response associations.
- [ ] **AC-02:** An integrated backward-addition journey covers removal/Undo, Priority reconfirmation, Rating reorder, help,
  locale switch and supported reload.
- [ ] **AC-03:** Previously answered Yes/No groups require a fresh answer after additions; pure order changes retain the answer
  and durable priority.
- [ ] **AC-04:** Blind re-rating, contextual accessibility names, entry/return focus and initial summary Retry work together with
  shared navigation.
- [ ] **AC-05:** Production browser journeys verify consistent action slots and no document overflow in both locales and viewport
  sizes.
- [ ] **AC-06:** Terminal NEMAR No retains Finish Anyway, Persistence Gate and confirmed completion; supported promotion/retry
  cases preserve IDs and exactly-once use counts.
- [ ] **AC-07:** Pending writes, ownership/provider changes, stale callbacks, reset cancellation and uncertain retained drafts
  preserve existing safety contracts.
- [ ] **AC-08:** Existing affected unit/browser interactions are migrated from unified entry without dropping domain assertions or
  converting failures to skips.
- [ ] **AC-09:** The root typecheck, lint, dependency, full unit/integration and full Chromium suites pass on the final
  implementation revision, or unresolved gates are explicitly reported and closure withheld.
- [ ] **AC-10:** The two prior intermittent test failures are reproduced or investigated with recorded commands/results; unchanged
  serial reruns alone are not described as a clean original run.
- [ ] **AC-11:** Physical-device/native-screen-reader checks and remote validation have separate evidence/status; inherited
  exceptions are never silently closed.
- [ ] **AC-12:** Every upstream ticket has a complete Resolution with AC evidence; the final handoff distinguishes original Wave
  13 closure from refinement completion.

## Test evidence criteria

- Run npm run typecheck, npm run lint, npm run depcruise --workspaces --if-present, npm test, and the web test:browser script.
- Use the existing full suites as the coverage inventory; the historical 787/205 counts are not a fixed expected count after
adding tests.
- Record the exact worker configuration. Preserve both initial failures and rerun results when diagnosing instability.
- Exercise local public-contract tests and existing browser transport fixtures before authorized remote scenarios.
- Run remote fixture-writing suites only under applicable current authorization; missing access is an unresolved gate, not a pass.
- Complete the spec's behavioral matrix and link each result to the upstream criterion it verifies.
- Record manual keyboard/viewport and native screen-reader evidence separately; include screenshots and geometry/focus assertions.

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

