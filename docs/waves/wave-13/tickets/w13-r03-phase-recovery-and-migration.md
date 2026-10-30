# W13-R03 — Restore supported questionnaire phases without granting unsafe retry authority

**What to build:** The Event Manager can reload a supported unsubmitted Guest draft into its correct phase while older drafts
migrate safely and uncertain/account work retains truthful recovery restrictions.

**Blocked by:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)

**Blocking:**

- [W13-R06](w13-r06-integrated-regression-and-readiness.md)

**Status:** done — closed for authorized local implementation scope
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D1, D5, D6. **Audit coverage:** A4.
**Execution gate:** Implementation is authorized by the current user parallel charter.
Honor functional prerequisites and the current local-only verification scope; record remote gates as unresolved.
**Baseline:** `6152e16`; original W13-01 through W13-09 are completed prerequisites, not tickets to reopen.

## Scope and boundaries

Implementation, styles, fixtures and test edits stay strictly inside `packages/pic-web`.
Only this ticket's Resolution and the refinement specification/indexes may be updated outside that package.
Do not edit `packages/pic-engine`, adapters, their tests, migrations, seeds, root dependencies or lockfiles.
Use the existing public engine/composition seams. If a required capability is absent, report the bounded contract gap;
do not bypass the Seam or expand scope without explicit authorization.

1. Version the web recovery envelope for phase, confirmation state, help return target and logical focus.
2. Migrate valid version 1 unsubmitted Guest drafts into Listing without changing retained topic data.
3. Restore supported version 2 phase state and validate destinations against the draft and owner/generation.
4. Preserve read-only recovery for account drafts, attempted/uncertain writes and membership revisions.
5. Integrate storage-unavailable behavior, reset invalidation, and safe recovery with the refined navigation.
6. Prove membership/retry safety through existing public contracts; do not extend persistence capabilities.

## Out of scope

No cloud synchronization, closed-tab guarantee, general authenticated hydration, new database fields, engine-private hydration, or
reconstructed retry requests from serialized data.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## End-to-end demonstration

Reload an unsubmitted Guest draft during Rating and resume with the same responses and priority. Restore a version 1 draft into
Listing with its values retained but ratings hidden. Reload an uncertain membership save and observe read-only recovery without a
repeated mutation.

## Acceptance criteria

- [x] **AC-01:** The new envelope explicitly distinguishes supported version 2 phase state and continues accepting the previous
  supported version.
- [x] **AC-02:** Version 1 unsubmitted Guest drafts migrate to Listing with exact IDs/title/names/order/polarity/intensity
  retained; Priority is unconfirmed.
- [x] **AC-03:** Valid unsubmitted Guest drafts reload correctly from Listing, Priority and Rating, including help/preparation
  return and logical focus.
- [x] **AC-04:** Impossible phase/confirmation combinations fall back to an appropriate earlier phase without data loss,
  fabricated input or therapeutic writes.
- [x] **AC-05:** Unknown/malformed envelopes follow the existing safe recovery policy; unrelated storage is never cleared.
- [x] **AC-06:** Attempted/uncertain writes, account drafts and membership revisions preserve their existing read-only
  restrictions after reload.
- [x] **AC-07:** Serialized state cannot grant write authority, reconstruct a frozen mutation, or revive a stale owner/generation
  callback.
- [x] **AC-08:** Storage unavailable, oversized data and malformed values produce truthful behavior; in-memory work remains usable
  where safe.
- [x] **AC-09:** Historical zero remains unchanged; initial new-topic validation still requires 1–10 and never silently coerces
  stored values.
- [x] **AC-10:** Reset, account/provider changes and promotion recovery cannot restore another inquiry's editable draft or expose
  another owner's data.
- [x] **AC-11:** Existing exact retries, revision conflicts, joint-answer membership validity and promotion/Finish idempotency
  remain unchanged.

## Test evidence criteria

- Use mounted reload and recovery prior art with real session-storage envelopes and public aggregate reads.
- Cover each phase in version 2, version 1 migration, old return targets, malformed/unknown versions and inconsistent confirmation
state.
- Inject storage read/write failures and retained size/row-limit boundaries without broad storage cleanup.
- Compare data and provider mutation counts before/after reload; read-only envelopes must cause zero submission attempts.
- Run owner/provider transition, pending promotion, reset, questionnaire reload and membership-revision regressions.
- Browser evidence reloads all supported Guest phases in both languages and demonstrates truthful restricted recovery.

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

**Implementation (reviewed and integrated):** Version 2 retains the presentation phase, confirmed membership IDs,
logical focus and Guide return target in the existing tab storage key. Version 1 migrates to unconfirmed Listing.
Only an unsubmitted Guest draft can regain editable phase/Guide state; account, attempted and revision drafts remain read-only.
Named-row and membership prerequisites downgrade incompatible phases without changing rows. Retry closures remain in memory only.
Guide and initial focus restoration are guarded by the current identity, generation, visible panel and recovery state.

**AC evidence:**

- AC-01/02: mounted `questionnaire-reload.test.tsx` migrates a v1 envelope with title, IDs `second`/`first`, names,
  order, polarity and intensities 0/10 intact and unconfirmed Listing; v2 restores all three phases.
- AC-03: mounted reload tests cover preparation return and input focus, Rating focus and Guide return. Production Chromium
  covers all phases and actual focus in Hebrew/English plus Guide reload/return in both languages (10/10 including AC-06).
- AC-04/05: mounted inconsistent confirmation and empty-row cases downgrade safely; malformed, unknown, oversized and
  201-row envelopes are rejected; unrelated storage is retained.
- AC-06/07: mounted attempted Guest and account recovery cases remain read-only; the attempted v2 case observes zero
  `saveGroup` calls. Existing reset/navigation, revision and promotion suites exercise stale callbacks and exact retry guards.
- AC-08/09: mounted storage read and write/invalidation failures retain usable in-memory work; size/row limits and
  historical zero are checked. Zero remains unchanged and fails fresh submission validation without a provider write.
- AC-10/11: existing owner, reset, promotion, membership and retry regressions are included in the strict local suite.
  No engine, adapter, schema or dependency changes are made.

**Evidence and limits:** First Rating tracer failed (`listing` versus `rating`), then passed. Two subsequent mounted
focus/Guide cases failed before implementation and passed after. The first expanded production browser run failed 8/10;
the next passed 8/10 with Guide reopening failing in both languages. The final run passed 10/10 after startup recovery
restoration was corrected. Browser command from `packages/pic-web`: `node ../../node_modules/@playwright/test/cli.js test
tests/questionnaire-recovery.browser.test.ts --project=chromium --workers=1 --output
../../.scratch/w13-r03-browser-guide-final-output`; synthetic `https://fixture.invalid` transport was intercepted and the
installed Chromium path was used. Logs are in this checkout's ignored `.scratch`.

The strict local selection excludes `**/*.remote.test.*`, `**/happy-path-e2e.test.tsx` and names matching
`promote path remote integration`; five embedded remote cases are filtered, not passed. A host interruption invalidated one
run (477 passed, 6 failed, 6 skipped, four worker errors); five affected files passed 70/70 unchanged on serial rerun.
Final strict local command from the checkout root: `node node_modules/vitest/vitest.mjs run packages/pic-web/src
--exclude "**/*.remote.test.*" --exclude "**/happy-path-e2e.test.tsx" --testNamePattern
"^(?!.*promote path remote integration)" --maxWorkers=2` passed 49 files, 510 tests, with five remote tests filtered
(100.93 seconds). Independent specification and standards rechecks found no remaining findings; local-scope closure is
recorded below. Typecheck, lint and dependency cruise passed on the current source; web dependency cruise reported 812 modules
and 1,919 dependencies. No real remote authentication was run.
Native accessibility, physical-device/manual QA and the existing practical-copy exception remain unresolved.


**Root integration:** Reviewed and integrated on main at e8bc5b6 (R03) and e0c22fb (R05).
R06 now owns assembled verification; deferred remote/manual requirements remain open as stated above.
