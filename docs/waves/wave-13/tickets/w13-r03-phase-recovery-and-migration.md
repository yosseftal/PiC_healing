# W13-R03 — Restore supported questionnaire phases without granting unsafe retry authority

**What to build:** The Event Manager can reload a supported unsubmitted Guest draft into its correct phase while older drafts
migrate safely and uncertain/account work retains truthful recovery restrictions.

**Blocked by:**

- [W13-R02](w13-r02-reversible-editing-and-additions.md)

**Blocking:**

- [W13-R06](w13-r06-integrated-regression-and-readiness.md)

**Status:** ready-for-agent
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D1, D5, D6. **Audit coverage:** A4.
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

- [ ] **AC-01:** The new envelope explicitly distinguishes supported version 2 phase state and continues accepting the previous
  supported version.
- [ ] **AC-02:** Version 1 unsubmitted Guest drafts migrate to Listing with exact IDs/title/names/order/polarity/intensity
  retained; Priority is unconfirmed.
- [ ] **AC-03:** Valid unsubmitted Guest drafts reload correctly from Listing, Priority and Rating, including help/preparation
  return and logical focus.
- [ ] **AC-04:** Impossible phase/confirmation combinations fall back to an appropriate earlier phase without data loss,
  fabricated input or therapeutic writes.
- [ ] **AC-05:** Unknown/malformed envelopes follow the existing safe recovery policy; unrelated storage is never cleared.
- [ ] **AC-06:** Attempted/uncertain writes, account drafts and membership revisions preserve their existing read-only
  restrictions after reload.
- [ ] **AC-07:** Serialized state cannot grant write authority, reconstruct a frozen mutation, or revive a stale owner/generation
  callback.
- [ ] **AC-08:** Storage unavailable, oversized data and malformed values produce truthful behavior; in-memory work remains usable
  where safe.
- [ ] **AC-09:** Historical zero remains unchanged; initial new-topic validation still requires 1–10 and never silently coerces
  stored values.
- [ ] **AC-10:** Reset, account/provider changes and promotion recovery cannot restore another inquiry's editable draft or expose
  another owner's data.
- [ ] **AC-11:** Existing exact retries, revision conflicts, joint-answer membership validity and promotion/Finish idempotency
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

