# W13-R04 — Use predictable navigation, continuation, and overlay dismissal across screens

**What to build:** The Event Manager encounters Back, continuation, and Close in stable shared slots, with consistent visual
treatment and non-destructive dismissal throughout the inquiry.

**Blocked by:**

- [W13-R01](w13-r01-three-phase-questionnaire.md)

**Blocking:**

- [W13-R05](w13-r05-accessible-rating-and-summary-recovery.md)

**Status:** done — closed for the authorized local implementation scope.
**Specification:** [W13-R refinement specification](../specs/w13-refinement-spec.md).
**Contract:** D7, D8. **Audit coverage:** A5, A6.
**Execution gate:** Implementation is authorized by the current user parallel charter.
Honor functional prerequisites and the current local-only verification scope; record remote gates as unresolved.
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

- [x] **AC-01:** A single shared contract defines Back, primary, secondary, Close, responsive slot sizes and visual states;
  individual screens no longer choose recurring-action geometry independently.
- [x] **AC-02:** Back/guide Return uses the top inline-start slot. An absent action reserves its space without creating an inert
  focus target.
- [x] **AC-03:** Primary continuation remains in the reserved footer outside scrolling content, with identical slot bounds when
  the secondary action is absent or present.
- [x] **AC-04:** Compact layouts reserve secondary-above-primary rows; wider layouts reserve secondary/primary columns with
  primary at inline-end.
- [x] **AC-05:** Each adopted control has at least 48x48 CSS-pixel hit area; Back and Close dimensions are shared across
  applicable screens.
- [x] **AC-06:** Both languages and long supported labels fit without clipping. Enlarged text uses a consistent responsive layout
  rather than truncating essential labels.
- [x] **AC-07:** Primary/secondary/quiet/focus/hover/pending/disabled variants are shared; state feedback does not move or resize
  recurring actions.
- [x] **AC-08:** Joint Yes/No and advisory continuation retain their meanings and sovereign No path while using the shared footer.
- [x] **AC-09:** Welcome, guide/preparation, questionnaire phases, summary/re-rating, picker, completion and recovery adopt the
  applicable contract.
- [x] **AC-10:** Utility and Persistence Gate Close/Escape dismiss without submitting or discarding work; focus returns to the
  valid invoker and modal containment remains intact.
- [x] **AC-11:** Pending operations and reset confirmations retain existing close/settlement safeguards; Close is never
  implemented as Continue without saving.
- [x] **AC-12:** One 100dvh viewport, internal card/table scrolling, safe-area insets, RTL mirroring and ordinary/reduced motion
  remain valid.
- [x] **AC-13:** Player Navigation Tree, terminal response and Finish/Finish Anyway availability are unchanged; visual reuse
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

- [x] The demonstration works and every AC above has concrete evidence in Resolution.
- [x] Targeted unit/integration and browser tests pass on the final diff, alongside typecheck, lint and dependency checks.
- [x] Changed behavior is tested within this slice; essential test migration is not deferred to R06.
- [x] Existing public contracts and safety assertions remain intact; no unsupported cross-package edits are present.
- [x] Shared composition, navigation, frame and message modules have coordinated ownership; prerequisite changes are integrated.
- [x] Commands, revision, environment, failures, reruns, skips and manual/remote limits are recorded accurately.
- [x] The ticket and indexes reflect actual completion; unresolved required checks prevent a false closed status.

## Resolution

**Independent review:** The orchestrator reported both Spec and Standards clear on the shared frame/action diff and on the
  bounded synchronous-invoker context/caller/provider/scope follow-up. Integration remains the orchestrator's responsibility.

**Implementation:** Implemented in the isolated R04 checkout from `ee1f9fd81deb8a4910cde2b3665aac6b50e70fe5`.
Main integration and independent review are complete for local scope; remote integration/readiness are not certified.

The shared `FrameAction`, `FrameNavigation`, `OverlayClose` and `OverlayHeader` contract owns variants and 48px icon controls.
`TherapeuticFrame` reserves Back and two footer slots even when absent, independently of content width.
The shared 40rem breakpoint uses compact secondary-above-primary rows and wide logical secondary/primary columns.
Slots reserve `max(64px, 4rem)` label capacity; text scale grows them consistently. Disabled/selected feedback adds no
visible suffix.
Welcome, guide Return, preparation, Listing/Priority/Rating, joint/advisory, summary/re-rating, picker and
completion/recovery adopt
that contract. Player retains its Navigation Tree and Finish/Finish Anyway placement; it opts out of workflow footer reservation.

The existing no-write Continue shortcut for an already answered joint question moves into utilities, preserving main Yes/No
and the two-choice limit. Advisory Continue stays in the primary footer. The exact aggregate/timestamp/write assertions remain.
The Gate and utilities share a header Close. Gate content scrolls beneath it; Close/Escape preserve work and busy/reset guards.
Finish, Finish Anyway and retry capture their actual invoking element synchronously before awaiting. A UI-only context
  scopes the capture by owner and inquiry generation; it imports no Session/engine module and is invalidated when scope changes.
  Gate consumption retains a transiently disabled invoker, validating at Close. General re-auth/recovery entry retains its
fallback.
  Focus returns to a valid connected invoker or the existing Finish/Player-header fallback, excluding body/html, disabled,
hidden/inert and disconnected targets. Close never invokes Continue without saving.

**AC evidence (local):**

| AC | Evidence |
| --- | --- |
| AC-01 | Shared frame slots/variants exercised by `uniform-actions-coverage.browser.test.ts` and the adopted journey. |
| AC-02 | Empty Back reserves a non-focusable slot; guide/preparation Return uses the same 48px header slot. |
| AC-03 | Four actual bilingual compact/wide journeys compare primary bounds within 1 CSS pixel across phases and screens. |
| AC-04 | Compact row and wide RTL/LTR column assertions cover zero, one and two actions, with the absent slot reserved. |
| AC-05 | Browser hit-area and matched Back/Close assertions require at least 48x48 pixels. |
| AC-06 | Hebrew/English at 320x568 and 1280x720, long labels and 100/200% root text scale fit without overflow. |
| AC-07 | Enabled, disabled, pending, hover and keyboard focus keep slot bounds; selected/disabled labels do not resize. |
| AC-08 | Actual No -> advisory -> dismiss -> finalize and existing no-write revisit regressions retain their meanings. |
| AC-09 | Actual journey covers welcome/guide/preparation/questionnaire/summary/re-rating/picker; mounted completion/recovery |
| | fixtures compare matching slots in both languages/sizes; Player browser regressions preserve its separate contract. |
| AC-10 | Four actual Player -> Terminal Yes -> Finish Gate keyboard journeys verify Close/Escape, snapshot equality, |
| | modal Tab containment and restored invoker; mounted Gate and existing Sheet tests cover the public provider seams. |
| AC-11 | Eight Gate pending/recovery/reset browser cases and mounted Gate/Player reset regressions retain guards. |
| AC-12 | Frame/Sheet tests verify containment, card/table scrolling, RTL and both motion modes. |
| AC-13 | Existing Unified Player terminal/Navigation Tree/sovereign Finish tests pass; no Player Back/Next is introduced. |

**Final local evidence:**

- Strict local mounted suite: **49 files, 492 passed, 5 filtered/skipped** (497 collected), 99.68s.
- Final browser gate: **8 repeated dismissal cases passed** (21.1s); **28/28 passed (1.4m)** affected safety/journey cases.
  The preceding 78-case run had 76 passed/2 focus failures; geometry remained unchanged by the final invoker-only fix.
- Typecheck and ESLint pass; dependency cruiser reports **812 modules, 1918 dependencies, zero violations**.
- `git diff --check` and the changed/new test/fixture 130-character line check pass.
- Final commands and recoverable outputs are under the ignored `.scratch/r04-evidence/` inside this isolated checkout:
  `commands.json`, `final-local-unit.log`, `final-browser-before-focus-diagnosis.log`,
  `invoker-red.log`, `invoker-green.log`, `final-invoker-repeat.log`, `final-focus-regressions.log` and retry logs.
- Browser screenshots/traces live in `packages/pic-web/node_modules/.cache/r04-final-frozen-browser/`,
  `r04-final-invoker-repeat/` and `r04-final-focus-regressions-2/` beneath that same cache directory.
  Screenshots support review; keyboard, storage, aggregate and geometry assertions establish behavior.

Mounted command from the checkout root:

```text
node node_modules/vitest/vitest.mjs run packages/pic-web/src
  --exclude '**/*.remote.test.*' --exclude '**/happy-path-e2e.test.tsx'
  --testNamePattern '^(?!.*promote path remote integration)' --maxWorkers=2
```

The preceding 78-case browser command from `packages/pic-web` uses `node ../../node_modules/@playwright/test/cli.js test`,
`--workers=1 --output=node_modules/.cache/r04-final-frozen-browser`, and these 15 files:
`uniform-actions`, `uniform-actions-coverage`, `uniform-dismissal`, `therapeutic-frame`, `therapeutic-sheet`,
`w13-07-education`, `questionnaire`, `questionnaire-navigation`, `summary-presentation`, `unified-player`,
`persistence-gate`, `player-reset`, `inquiry-reset`, `production`, `w13-integrated-journeys` (all `.browser.test.ts`).
After the invoker-only fix, the orchestrator authorized bounded revalidation rather than repeating unchanged geometry:
`uniform-dismissal.browser.test.ts --workers=1 --repeat-each=2` (8 passes), then `persistence-gate`, `player-reset`,
`unified-player`, `inquiry-reset`, `production` and `w13-integrated-journeys` with one worker (28 passes).
Their fresh output paths are `node_modules/.cache/r04-final-invoker-repeat` and `r04-final-focus-regressions-2`.
The full strict-local mounted suite then passed on the final runtime diff; no files changed during these gates.

Environment: Windows, Node v24.21.0; `PLAYWRIGHT_BROWSERS_PATH=C:/Users/benda/AppData/Local/ms-playwright`.
Auth-aware browser fixtures use `VITE_SUPABASE_URL=https://fixture.invalid` and
`VITE_SUPABASE_ANON_KEY=fixture-public-key`; transport fixtures intercept requests. No actual `.env` or credentials are copied.
Windows Vite cache/loopback calls used approved escalation. Shared ports 4173/4174 were coordinated with the orchestrator.

**Red/green history and deviations:**

- Mounted Gate first red: labelled Close absent. Browser first red: all four welcome-to-Listing geometry cases drifted
  (over 72px compact and 307px wide). Both led to the shared implementation.
- The first sandboxed Vitest attempt hit Windows cache `EPERM`; the escalated retry reached the actual failing test.
- An early full local filename-only exclusion discovered five embedded remote scenarios in `promote-path.test.ts`.
  They stopped at missing environment setup; the exact name-pattern exclusion above subsequently filtered them explicitly.
- Early mounted runs exposed expected presentation-test migrations and load-sensitive timeouts. All domain assertions remain.
  The final local suite above passes without changing test timeouts or global test configuration.
- An unfrozen 20-case run had 19 passed/1 failed during a source-save Vite reload and is not certification evidence.
- Frozen 74-case run: 63 passed/11 failed. It exposed a real body-as-invoker focus bug (fixed), plus obsolete header geometry,
  transition-time null bounding boxes and an incorrectly capitalized English Close selector (test repairs).
- Next frozen 78-case run: 77 passed/1 reset-cancellation focus failure. Its unchanged four-case reset retry passed.
  A concurrent mounted run had 490 passed/1 multi-screen timeout/5 filtered; the unchanged case retry passed in 3.59s.
  A later serial 78-case run passed 76 and exposed two recurring compact Finish-focus failures.
- The diagnostic loop reproduced four failures out of eight and recorded Terminal NEMAR's heading as the restored control.
  A deterministic mounted test pauses the public `saveGuestSessionGate` boundary, moves focus to that heading, then closes
  the Gate. It failed before synchronous trigger capture and passes afterward. The final eight-case repetition passes,
  alongside focused Gate/Terminal/Player/Sheet **41 mounted cases**. All temporary focus instrumentation was removed.
  The first affected safety run had 26 passed/2 failures because the original-title Gate locator was already hidden during
  reset confirmation, before discard settled. The test now waits for zero dialogs before retaining its exact storage-null
  assertion. No reset implementation or domain assertion changed.
  Final affected browser and full strict-local reruns are recorded above; no test timeout or global configuration was changed.
- R04 changed only `packages/pic-web` and this ticket's Resolution. No engine, adapter, SQL, seed, dependency or lock edits.
  R02 owns draft/removal/Undo semantics; the orchestrator must preserve both shared caller edits during integration.

**Remaining verification:** Remote authentication/integration and physical/native assistive-technology QA remain unresolved.
Existing Wave 13 practical-copy/transcript and manual-QA exceptions remain open. R05 naming/re-rating focus/read-retry work is
outside this slice. R02/R04 caller convergence and suite-index closure are complete; R06 full-suite/readiness work remains
pending.

**Main convergence and closure:** R04 worktree `5d77a79` is integrated as `3e436ca`; final test-only repair is `cae193d`.
The manual SymptomAddStep conflict preserves controller-owned R02 removal/Undo and transfers Add focus to the shared
secondary FrameAction, retaining native external-form submission. Both review axes separately rechecked this bridge.
Final main mounted gate: **49 files / 498 passed / 5 remote cases filtered**, 100.81s, exit 0.
Final main Chromium convergence gate: **40/40 passed**, 1.3m, with synthetic public configuration and intercepted transport.
It covers questionnaire correction, answered membership/durable priority, uniform slots/completion and modal dismissal.
Root typecheck, lint (isolated `.scratch/**` copies excluded), and both dependency graphs pass.
The first merged mounted run passed 495 and failed 3: one joint-button appearance wait and two five-second journey
budgets. The bounded test-only repair preserves every domain assertion; 52 affected tests then passed, followed by
the final 498-test gate. Both reviewers found no coverage weakening in the three-line repair. Runtime is unchanged.
No new full-global Chromium or full-root remote pass is claimed; R06 and remote verification remain open.
See [combined verification](../audits/w13-r02-r04-verification-and-review.md) and
[parallel checkpoint](../handoffs/w13-r02-r04-parallel-checkpoint.md).
