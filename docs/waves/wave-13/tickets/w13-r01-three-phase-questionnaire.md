# W13-R01 — Complete a fresh questionnaire through Listing, Priority, and Rating

**What to build:** The Event Manager completes a fresh questionnaire by listing topics, confirming manual priority, and rating the
ordered list before the actual joint question.

**Blocked by:** None (eligible after implementation authorization).

**Blocking:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)
- [W13-R04](w13-r04-uniform-actions-and-dismissal.md)

**Status:** done — closed for the authorized local implementation scope.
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

- [x] **AC-01:** Initial entry shows only the optional title, topic-name fields, Add, and continuation/navigation; no polarity,
  intensity, or manual move controls exist in Listing.
- [x] **AC-02:** Listing continuation requires at least one nonblank name, preserves duplicate names as distinct IDs, and accepts
  an omitted or whitespace-only title.
- [x] **AC-03:** Priority displays the compiled names with keyboard Move Up/Down, boundary disabling and a polite position
  announcement; no Add or rating controls are exposed.
- [x] **AC-04:** Confirming Priority opens inline Rating in the chosen order; each new topic has explicit 1–10 intensity and
  independent polarity, with appropriate endpoint descriptions.
- [x] **AC-05:** Untouched intensity cannot satisfy submission; choosing polarity does not reset intensity; existing
  re-rating/history retain genuine 0–10 values.
- [x] **AC-06:** Reordering in Rating preserves exact ID/name/polarity/intensity associations and remains possible without
  returning to Priority.
- [x] **AC-07:** Basic Back preserves every response and order, performs zero therapeutic writes, and returns Joint -> Rating ->
  Priority -> Listing -> preparation as applicable.
- [x] **AC-08:** Creation/name edits are accepted only in Listing; move actions only in Priority/Rating. Current and captured
  out-of-phase callbacks cannot mutate the draft.
- [x] **AC-09:** Phase changes and partial fields create no engine group or provider save. Submission uses the existing complete
  operation, then the real joint answer/finalization path.
- [x] **AC-10:** Fresh Guest and authenticated flows retain owner/generation checks, pending-operation handling and sovereign No
  continuation.
- [x] **AC-11:** Existing reload retains supported fields and returns safely to Listing until R03; no unsupported phase location
  is serialized into the old envelope.
- [x] **AC-12:** Hebrew/English, RTL/LTR, keyboard control and ordinary/reduced motion work; obsolete combined-entry expectations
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

- [x] The demonstration works and every AC above has concrete evidence in Resolution.
- [x] Targeted unit/integration and browser tests pass on the final diff, alongside typecheck, lint and dependency checks.
- [x] Changed behavior is tested within this slice; essential test migration is not deferred to R06.
- [x] Existing public contracts and safety assertions remain intact; no unsupported cross-package edits are present.
- [x] Shared composition, navigation, frame and message modules have coordinated ownership; prerequisite changes are integrated.
- [x] Commands, revision, environment, failures, reruns, skips and manual/remote limits are recorded accurately.
- [x] The ticket and indexes reflect actual completion; unresolved required checks prevent a false closed status.

## Resolution

**Implementation completed (2026-10-29):** Closed for the current authorized local implementation scope.
The implementation commit containing this Resolution is based on `78fdd0e`.
See the [verified checkpoint](../handoffs/w13-r01-checkpoint.md) for the recorded source commit and exact next entry.
Remote verification remains unresolved under the user's subsequent local-only directive.

**Solution and decisions:** The composition-owned draft now holds Listing, Priority and Rating presentation phases.
Stable row IDs retain names, manual order, polarity and explicit intensity. A phase revision rejects captured handlers
after leaving their phase, including after returning to the same phase. Current handlers also enforce each phase's
permitted fields/actions. Phase changes use the existing navigation settlement and access checks, with no therapeutic writes.
The shared horizontal transition reflects the phase; reduced-motion behavior stays in the existing container.

Initial intensity uses explicit numeric buttons 1 through 10, with independent polarity and localized endpoint wording.
Committed rows reveal no historical rating dimensions. Existing historical zero, re-rating, complete submission,
membership revision, frozen retries, actual joint answers and sovereign No continuation retain their established contracts.
Joint Back opens Rating for fresh and previously saved Guest groups. Failed membership recovery can retry its frozen
operation from any retained phase. Existing version 1 reload safely returns unsubmitted fields to Listing; no new phase
destination is serialized. The new recovery envelope and removal/Undo remain assigned to R03 and R02 respectively.

**Targeted evidence:** All commands ran from the repository root on Windows, against the uncommitted R01 diff.

- `npx vitest run packages/pic-web/src/questionnaire-phases.test.tsx
  packages/pic-web/src/questionnaire-submission.test.tsx packages/pic-web/src/questionnaire-navigation.test.tsx
  packages/pic-web/src/questionnaire-reload.test.tsx --maxWorkers=1` passed **55/55 tests in 4 files**, 72.52 seconds.
- `npm run typecheck --workspace=pic-web` passed.
- Targeted ESLint passed for the draft, phase/submission tests, test helper, symptom screen and shared screen frame.
- `git diff --check` passed; the owned source/test files have no lines over 130 characters.
- The unit migration helper separately reported **44/44 tests in 4 files** passing for localized symptom flow,
  inquiry reset, returning identity and symptom-group creation. It updated the remote happy-path test but did not run it.

**Failures and repairs:** The resumed first four-file run passed 49/50, exposing a real failed-revision retry regression
after returning to Listing. The preserved retry is now invoked independently of the retained presentation phase.
A new mounted saved-Guest Back regression first failed with Listing instead of Rating, then passed after the re-entry fix.
The focused pair passed 2/2. A misplaced phase probe initially changed Listing data legally; the test was corrected to
capture its actions after reaching Priority. The final 55-case run above includes that correction and four pending-operation
outcomes: settlement, failure, provider replacement and inquiry-generation reset.

**AC evidence at closure:** These mappings are covered by the passing local and Chromium gates below.

| Criterion | Evidence |
| --- | --- |
| AC-01 | Mounted and bilingual browser tests confirm absent Listing polarity, intensity and moves. |
| AC-02 | Submission cases cover blank names, whitespace title and duplicate names with distinct IDs. |
| AC-03 | Phase test checks compiled Priority and absent Add/rating; reorder/focus/boundary/status checks retained. |
| AC-04 | Phase test selects 1 and exposes 10; submission records 10, independent polarity and chosen order. |
| AC-05 | Untouched score prevents writes; polarity retains selected 1; historical zero tests preserve exact records. |
| AC-06 | Submission reorder checks stable IDs and exact name/intensity/polarity associations. |
| AC-07 | Mounted Back roundtrip and saved-Guest Back retain responses/aggregate with zero navigation writes. |
| AC-08 | Current phase guards and captured Listing/Priority handlers are probed, including a Listing roundtrip. |
| AC-09 | Provider save counts remain zero before submit; one complete save precedes the actual joint question. |
| AC-10 | Four phase settlement outcomes, submission owner/generation cases and migrated identity tests pass. |
| AC-11 | Reload cases retain supported fields and return to Listing; read-only and malformed recovery pass. |
| AC-12 | Localized tests and final Chromium keyboard/direction/viewport/motion cases pass. |

**Final local gates:**

- `node node_modules/vitest/vitest.mjs run packages/pic-web/src --exclude "**/*.remote.test.*"
  --exclude "**/happy-path-e2e.test.tsx" --maxWorkers=2`: **49 files / 494 passed**, 105.01s, exit 0.
- Full `npm run test:browser --workspace=pic-web -- --project=chromium --workers=2
  --output=node_modules/.cache/r01-full-1793268458877`: **209/209 passed**, 7.0m, exit 0; production build passed.
  Chromium used the installed browser via `PLAYWRIGHT_BROWSERS_PATH`; local servers used authorized loopback access.
- Root `npm run typecheck`, `npm run lint`, and `npm run depcruise -w packages/pic-web` passed on the final test repairs.
  Dependency graph: 809 modules / 1904 dependencies, zero violations.
- Independent Standards and Spec reviews reported zero actionable findings; both rechecked the final test-only repairs.
- Hebrew 320px Rating screenshot inspected: explicit inline numeric buttons, retained selection and internal card scrolling.
- Diff/line checks pass; no engine, adapter, SQL, schema, seed, dependency or lockfile edit.

**Full-run failure and repair record:** Before the local-only directive, exact `npm test` ran 794 tests: 785 passed and
9 failed in 4 files, exit 1, 136.16s. This was not a green full-root gate. One composition-root fixture still assumed
combined entry; it now reacquires phase-bound actions and separates name input from rating. Seven failures were long
rendered journeys/phase waits. Their assertions remain intact, with bounded 15s journey and 5s phase-wait budgets.
The repaired composition/submission/identity suites then passed **81/81**, 101.78s, followed by the 494-test gate above.
The ninth failure required `PIC_REGISTRATION_TEST_EMAIL`; the user then explicitly directed local verification only.

**Unresolved verification requirements:** Remote network authentication and integration gates, including real signup,
verification, authenticated persistence/promotion and remote happy-path parity, remain unverified for this closure.
Their exclusion follows the user's current instruction; no test was disabled or rewritten to manufacture a pass.
The original practical-guide copy exception and pending physical/native manual QA also remain open.
This implementation closure does not certify remote integration or overall product readiness.

**Evidence records:** [Independent review and verification](../audits/w13-r01-verification-and-review.md).

## Verification-scope correction discovered during parallel execution

The R01 command reported as local (494 passing tests) excluded remote filenames and the remote happy-path file,
but promote-path.test.ts also contains five tests in the embedded describe "promote path remote integration".
Thus that historical run passed 489 local tests plus five embedded remote tests; it was not strictly local-only.
Its command/result is preserved as executed. This corrects the scope label, not the underlying pass/failure evidence.
No new remote run is authorized. Current commands also exclude this describe explicitly before its setup hooks run.
Use the filename exclusions plus --testNamePattern "^(?!.*promote path remote integration)" for strict local execution.
Remote registration and the remaining integration requirements stay unresolved under the user's instruction.
