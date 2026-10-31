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

**Local implementation:** Assembled verification completed on the seven-file R06 web diff over parent `9bfdb16`.
The final source is the web tree in this `[W13-R06]` commit; the orchestrator records its exact hash in the final handoff.
Source remained frozen during final gates. Independent Spec and Standards reviews, including final geometry/contrast and
router rechecks, found no remaining findings. Overall product readiness remains withheld under the current local-only authority.

**Solution:** Extended both bilingual integrated journeys through removal/Undo, Priority reconfirmation, Rating reload
with stable IDs/order/polarity/intensity/focus, and contextual blind re-rating entry/save/cancel focus. Migrated obsolete
header selectors, full-width heading geometry, transparent Close contrast measurement and Gate ARIA/scroll-body assertions.
All original therapeutic state, mutation, exactly-once and contrast thresholds remain; no failures became skips.
Two real web defects were corrected: delayed slide completion no longer first moves focus away from a user-focused entering
panel or replays an older router target over current user focus, and the utilities frame no longer overrides its 48px
button minimum with the legacy 44px minimum.

### Acceptance evidence

The final strict local selection and full 32-file Chromium inventory below include these existing public-seam suites:

| Criterion | Evidence / status |
| --- | --- |
| AC-01 | `w13-integrated-journeys`, `questionnaire-phases`, `questionnaire-submission`, `returning-identity`: all three boundaries and exact IDs/responses, Guest and authenticated entry. |
| AC-02 | Extended bilingual `w13-integrated-journeys`: backwards addition, remove/Undo, reconfirmation, Rating moves, Guide/locale and supported reload with exact data and focus. |
| AC-03 | `membership-revision`, `durable-priority`, submission/integrated journeys: answered Yes/No additions require fresh responses; order-only changes retain answer and priority. |
| AC-04 | Extended integrated journeys plus `summary-presentation`, `questionnaire-phases`, navigation/recovery: contextual names, blind entry/return, read-only initial Retry, post-save exactly-once recovery. |
| AC-05 | `uniform-actions`, `uniform-actions-coverage`, `production`, bilingual/recovery/RTL journeys: Hebrew/English narrow/wide, action slots, 48px utility hit area, internal scroll, document bounds and reduced motion. |
| AC-06 | `wave12-journey`, bilingual/integrated journeys, completion/promotion local suites: Terminal No, Finish Anyway, Gate, exact IDs, retained retries and exactly-once counts. Remote parity remains deferred. |
| AC-07 | submission/navigation/reload, identity/reset, modal and promotion/completion suites: pending writes, authority replacement, stale callbacks, reset cancellation and uncertain read-only drafts. |
| AC-08 | Full local and browser inventories pass after the bounded migrations above; no domain assertions removed and no new skips. |
| AC-09 | Authorized local/static gates recorded below. Full-root remote/integration gate remains unresolved; overall closure/readiness withheld. |
| AC-10 | Initial and diagnostic failures preserved below. Original audit's unnamed two cases cannot be identified from repository records; this evidence limitation remains explicit. |
| AC-11 | Automated keyboard/geometry checks pass separately. Physical-device/native-screen-reader/manual QA, remote validation and practical-copy/transcript approval remain unverified. |
| AC-12 | R01–R05 have completed local Resolutions. Root owns the refinement final handoff and indexes; original Wave 13 closure is historical and does not certify refinement readiness. |

### Commands and final results

All logs below are in this isolated checkout's ignored `.scratch/r06-evidence/` (not committed).
Browser commands ran from `packages/pic-web` with synthetic `VITE_SUPABASE_URL=https://fixture.invalid`,
`VITE_SUPABASE_ANON_KEY=fixture-anon-key` and installed browser root
`PLAYWRIGHT_BROWSERS_PATH=C:/Users/benda/AppData/Local/ms-playwright`; Auth/REST fixtures intercept the transport.
Windows cache and loopback access required escalated local execution. No installs, real environment copies or remote suites.

- `npm run test:browser -- --project=chromium --workers=2 --retries=0 --output=../../.scratch/r06-evidence/final-browser-verified`:
  **261/261 passed in 32 files, 6.6 minutes, two workers, zero retries** (`final-browser-verified.log`).
- From checkout root: `node node_modules/vitest/vitest.mjs run packages/pic-web/src --exclude "**/*.remote.test.*"
  --exclude "**/happy-path-e2e.test.tsx" --testNamePattern "^(?!.*promote path remote integration)" --maxWorkers=2`:
  **49 files passed, 525 local tests passed, 5 embedded remote cases filtered/skipped, 108.49 seconds**
  (`final-local-canonical.log`). Browser-only `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are cleared in
  the unit child shell. Five embedded remote cases are filtered/skipped, never counted as local successes.
- `npm run typecheck`: **passed all workspaces** (`final-typecheck.log`).
- `npm run lint -- --ignore-pattern ".scratch/**"`: **passed** (`final-lint.log`).
- `npm run depcruise --workspaces --if-present`: **passed, zero violations**; web 812 modules/1,923 dependencies
  (`final-depcruise.log`).
- `git diff --check`: **passed**. No engine/adapter/schema/dependency/lock changes; runtime changes add no normalization or port-shaping duplication.

### Failure and rerun provenance

Initial integrated extension: 2/2 browser cases passed (`targeted-browser-local.log`). Initial complete browser gate:
250 passed / 11 failed, 261 discovered in 32 files, 7.3 minutes (`full-browser.log`), two workers, zero retries.
Ten failures exposed obsolete test assumptions; one was the real 40-to-210 card scroll jump. Its unchanged exact-scroll
case failed three repeated attempts (`scroll-reproduction-selected.log`) and a focus-stack probe proved late slide
panel focus followed by Rating-button refocus before drawer admission (`focus-probe.log`). The one-line focus guard
passed the same case (`scroll-green.log`, 1/1, 8.1 seconds). Temporary instrumentation was removed.

The next 11-case selection passed 7 / failed 4 (`repaired-targets.log`): the strengthened 48px check revealed the actual
legacy CSS override; computed minimum was 44px (`hitarea-probe.log`). After its fix the four RTL cases progressed to
their obsolete heading-left comparison (`repaired-targets-final.log`, 7/4), then to transparent Close being incorrectly
treated as opaque black (`repaired-targets-verified.log`, 7/4). Final targeted selection passed 11/11 in 27.7 seconds
(`repaired-targets-green.log`). A subsequent zero-border-width measurement guard is included in the final full gate.
Text contrast 4.5 and painted-border contrast 3 remain unchanged; only absent borders are excluded from border measurement.

A subsequent full run passed 260/261 in 7.0 minutes (`final-full-browser.log`), exposing the remaining router facet of
the late-focus race in Hebrew reduced-motion keyboard navigation. Three probed runs passed one/failed two:
`keyboard-probe.log` records enabled, non-inert Undo accepting focus, followed by the router refocusing a stale name
before Enter. Its guard now preserves a focused descendant while retaining normal destination-heading focus when the
panel itself is focused. The unchanged four locale/motion keyboard cases and exact-scroll case each passed three times:
15/15, 30.3 seconds (`focus-journeys-green.log`). A partial renewed browser run was intentionally interrupted before
completion to run local/static checks first (`final-full-browser-renewed.log`); it is not a completed gate or retry pass.
Final browser/local/static results above supersede neither the retained failures nor their distinct diagnosis.

The first broad unit invocation mistakenly supplied the browser-only synthetic VITE configuration: 462 passed/63 failed/
5 filtered, nine failed files, 107.33 seconds (`final-local.log`). Without changing source, the affected summary/reset/
content-presentation files passed 37/37 in 7.11 seconds after removing those two VITE values
(`unit-environment-comparison.log`). The canonical full selection above uses the established unit environment; the
misconfigured invocation is retained separately and is not described as a clean or canonical product verdict.

Original audit provenance remains 644/646 initially and 49/49 unchanged serial rerun, with no case names available.
The later independently recorded submission/identity failures in the R06 verification plan are distinct; the final strict
selection includes those files with their persistence/history/ownership assertions retained. An unchanged rerun is never
described as the original clean result. Generic root `npm test` was intentionally not run because it includes deferred remote
network/authentication work. Those remote gates, physical/native manual checks and inherited practical-copy exception remain open.
