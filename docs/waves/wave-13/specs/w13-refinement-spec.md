# W13-R — Questionnaire and interaction refinement specification

**Date:** 2026-10-28 (Asia/Jerusalem).
**Publication completed:** 2026-10-29 (Asia/Jerusalem).
**Status:** R01/R02/R04 implemented for local scope; R03/R05 are next, followed by R06 convergence.
**Baseline:** `6152e16`.
**Source:** the approved Audit & Delta Report, referred to in the conversation as `wave-13-audit`.
**Publication:** local specification and six local tickets, as explicitly requested.
**Suite:** [Refinement tickets and DAG](../INDEX.md#w13-r-refinement-suite).

## Current verification authority (2026-10-29)

The user subsequently directed: skip remote network authentication tests for now and proceed with local mounted
application suites and local browser tests inside `packages/pic-web`. Record unavailable remote integration gates
as unresolved verification requirements in each Resolution. Do not request a signup address or run remote suites.
This later directive supersedes the original full-root/remote execution gate for the current implementation pass.
Local implementation completion does not certify remote integration or overall product readiness.

## Problem Statement

The Event Manager currently lists topics, chooses polarity, rates intensity, and orders priorities in the same rows.
This combines distinct decisions before the list is complete. An accidentally added blank row cannot be removed and
prevents completion. Recurring actions change position, size, or visual emphasis between screens.
Entering or cancelling blind re-rating loses keyboard focus. Repeated row actions lack topic-specific accessible names,
and a failed initial summary read can remain presented as loading without an explicit retry.

The Event Manager needs a calm sequence that separates listing, priority, and rating while retaining freedom to return,
add forgotten topics, and reorder existing topics. Navigation must preserve work and keep therapeutic decisions sovereign.

## Solution

Provide three distinct questionnaire phases within the existing Symptom Group journey:

| Phase | Available interaction | Forward action |
| --- | --- | --- |
| Listing | Topic names, optional title, Add, remove uncommitted row | Review priorities |
| Priority | Compiled names and Move Up/Down | Confirm order |
| Rating | Ordered names, explicit initial 1–10 intensity, polarity, Move Up/Down | Submit questionnaire |

Listing exposes no intensity, polarity, or manual ordering controls. Priority exposes no rating or creation controls.
Rating exposes no creation controls. To add a forgotten topic, the Event Manager returns to Listing.
Backward navigation retains the same draft. Submit continues into the existing actual joint-treatment question.

A shared frame gives Back, primary continuation, secondary actions, and overlay Close consistent locations and styles.
Keep the questionnaire, help, joint question/advisory, summary, treatment selection, completion, and recovery coherent.
Preserve the Unified Player's Navigation Tree and sovereign Finish behavior.

## User Stories

1. As an Event Manager, I want to list topics without rating them, so that I can finish expressing my concerns first.
2. As an Event Manager, I want to omit a list title, so that naming does not delay the inquiry.
3. As an Event Manager, I want to add topics progressively, so that I can record thoughts as they arise.
4. As an Event Manager, I want duplicate names to remain distinct, so that separate experiences are not merged.
5. As an Event Manager, I want to remove an accidental uncommitted row, so that it cannot force an unwanted topic.
6. As an Event Manager, I want entered work retained when removing a row, so that other responses are unaffected.
7. As an Event Manager, I want to review a compiled list before ordering it, so that priority reflects the whole list.
8. As an Event Manager, I want keyboard priority controls, so that dragging is never required.
9. As an Event Manager, I want my manual order preserved, so that the app does not substitute its own priorities.
10. As an Event Manager, I want to confirm order before rating, so that each phase has one clear purpose.
11. As an Event Manager, I want explicit initial intensity choices from 1 to 10, so that an untouched input is not an answer.
12. As an Event Manager, I want independent polarity, so that magnitude does not determine positive or negative framing.
13. As an Event Manager, I want positive strength and negative interference wording, so that the scale fits the topic.
14. As an Event Manager, I want to reorder while rating, so that later reflection can refine my priorities.
15. As an Event Manager, I want ratings to follow their topics when reordered, so that responses never move to another topic.
16. As an Event Manager, I want to return to Listing to add a forgotten topic, so that entry has one predictable location.
17. As an Event Manager, I want Back to retain my responses, so that revisiting does not undo work.
18. As an Event Manager, I want to revisit help and return to my place, so that learning does not interrupt the draft.
19. As an Event Manager, I want language changes to preserve work and focus, so that presentation changes are safe.
20. As an Event Manager, I want supported reloads to restore my phase, so that interrupted work remains understandable.
21. As an Event Manager, I want uncertain saves described honestly, so that I do not accidentally submit duplicate work.
22. As an Event Manager, I want account changes to protect ownership, so that another account cannot see or submit my draft.
23. As an Event Manager, I want to answer again after adding to an answered list, so that the answer covers its membership.
24. As an Event Manager, I want reorder alone to preserve my joint answer, so that priority changes do not repeat that question.
25. As an Event Manager, I want a No answer to retain a way forward, so that a muscle test informs rather than blocks me.
26. As an Event Manager, I want prior ratings hidden during re-rating, so that I can respond without automatic anchoring.
27. As an Event Manager, I want explicit Reveal, so that I can choose to consult historical ratings.
28. As an Event Manager, I want Back and continuation in consistent places, so that navigation is predictable.
29. As an Event Manager, I want visible, non-destructive overlay Close, so that dismissal is distinct from discarding work.
30. As an Event Manager, I want keyboard focus moved and restored deliberately, so that I do not lose my place.
31. As an Event Manager, I want row actions named with topic context, so that assistive technology distinguishes them.
32. As an Event Manager, I want localized disabled and recovery feedback, so that the interface remains understandable.
33. As an Event Manager, I want an explicit retry when the summary cannot load, so that I can recover without guessing.
34. As an Event Manager, I want long content to scroll inside its card, so that navigation remains available.
35. As an Event Manager, I want reduced-motion support, so that phase changes respect my presentation preference.
36. As an Event Manager, I want Guest inquiry to remain available without authentication, so that starting remains free.
37. As an Event Manager, I want Finish Anyway preserved after Terminal NEMAR No, so that completion remains my choice.
38. As an Event Manager, I want completion to reflect confirmed persistence,
    so that the interface never promises an uncertain save.

## Implementation Decisions

### D1 — Ownership and the Seam

Application, interaction, styling, and test changes are restricted to `packages/pic-web`.
Documentation updates are limited to this refinement suite and its wave indexes.
Use existing public engine actions, composition providers, draft controllers, navigation, and recovery mechanisms.
There are no engine, adapter, repository-port, schema, migration, or seed changes in this suite.

Keep the composition-owned draft as the single owner of unsent questionnaire responses.
Components reflect it; only transient presentation state such as disclosure or focus belongs locally.
Do not introduce a second therapeutic state machine, a new persistent container, or private engine hydration.

### D2 — Phase and input contract

Use distinct presentation phases: Listing, Priority, Rating. Keep one stable-ID draft across them.
At least one named topic is required to leave Listing. An empty optional title is valid.
Blank or whitespace-only topic names produce localized, associated feedback and focus the affected input.
Do not silently discard a blank row on continuation; offer its explicit removal in Listing.

Creation, new-topic name editing, and uncommitted-row removal belong to Listing.
Priority and Rating allow ordering existing rows; Listing does not expose or accept manual reordering.
Both rendered controls and controller actions enforce phase boundaries, including stale captured callbacks.
Phase changes reject stale owner/generation access and cooperate with existing pending-operation settlement.

Treat the three phases as presentation state before the existing joint-question/summary/picker journey.
Help returns to the invoking phase, with its focus and scroll position where feasible.
Back from Listing retains the existing preparation destination; it does not discard work or restart welcome.
Back from the joint question returns to Rating; earlier backward destinations retain their existing semantics.

### D3 — Rating semantics and Atomic Focus

Initial intensity is an explicit integer from 1 through 10, rendered inline with each ordered topic.
Use accessible numeric buttons or a native slider with an explicit untouched/confirmed distinction.
A slider's displayed minimum must not count as a submitted response until the Event Manager selects it.
Provide clear endpoint descriptions and current value. Keyboard operation must support the complete range.
Polarity remains independent and changeable; retain the existing default polarity without deriving it from text or magnitude.
Polarity controls first appear in Rating. Changing polarity never resets an explicit intensity.

This approved initial-questionnaire presentation refines the earlier unified-row design.
It allows an ordered inline initial-rating list while each interaction edits one topic's response.
DEC-009's single-topic blind re-rating journey remains unchanged; no multi-topic historical re-rating is introduced.
Do not globally change the domain's 0–10 range: historical zero and re-rating zero remain valid.

Existing committed rows in an addition revision retain their IDs and stored ratings unchanged.
Listing and Priority show names without rating dimensions, including for committed rows.
Rating provides initial inputs for new rows; committed rows are identified as already recorded without exposing prior values.
Re-rating a committed topic remains the separate blind summary action, not an implicit edit of an initial-rating draft.
Current responses entered in the same unsubmitted draft may be retained and shown when returning to Rating.
Historical values are never used to prefill a new blind response; only explicit Reveal may disclose them.

### D4 — Non-destructive transitions and removal

Back never submits, finalizes, resets, archives, deletes persisted work, or changes library use counts.
Listing to Priority validates names only. Priority to Rating confirms the current manual order.
Rating to submission validates every new row's name and explicit intensity; reorder remains available there.
Rows retain their values by stable ID, never by visual index. Duplicate names remain legal.

Adding or removing an uncommitted row requires another Priority confirmation before submission.
A Rating reorder is a direct refinement of the confirmed order and does not require a backward confirmation loop.
Retain all existing responses when a new topic is added. Only the new topic needs an initial response.
Removing an uncommitted row leaves other data intact and moves focus to an adjacent row or Add.
Offer an immediate Undo for removal, restoring the same ID, values, and position; keep this scoped to the active draft.
If all uncommitted rows are removed from a new list, remain in Listing with Add available and explain the minimum.
Never enable removal of already committed symptoms through this refinement.
Existing explicit new-inquiry discard confirmation is unchanged.

### D5 — Submission, priority, and membership continuity

Phase transitions cause no therapeutic repository writes.
Submitting a fresh questionnaire uses the existing complete snapshot/staging operation and continues to the joint question.
Keep the existing division between initial submission, actual joint response, and finalization.
An addition to an answered group uses the existing membership revision operation with a fresh actual joint response.
The original committed aggregate remains valid until the revised membership is committed.
Pure ordering changes preserve answer validity and use the existing durable order operation.
Do not fabricate answers, auto-split groups, or invalidate an answer merely because the Event Manager navigated Back.

Preserve revision checks, frozen retry payloads, operation identity, owner/generation guards, and promotion serialization.
Retries must not duplicate topics, answer writes, Finish side effects, or library use counts.
A technical recovery may pause navigation; retain work and expose its truthful recovery path.
Terminal NEMAR No remains Integrating and always retains the existing Finish Anyway path.

### D6 — Retained draft versioning

Version the web-only recovery envelope for phase, confirmed membership, help return target, and logical focus.
Accept the previous supported envelope; migrate valid version 1 unsubmitted Guest fields into Listing.
Preserve IDs, manual order, title, polarity, and explicit intensity while hiding rating dimensions before Rating.
Treat migrated Priority as unconfirmed. Never guess that the previous combined form confirmed the new phase boundary.
For valid version 2 unsubmitted Guest drafts, restore the supported phase and its response data.
Validate destinations against retained fields and phase prerequisites; recover incompatible destinations to a safe earlier phase.
Malformed/unsupported envelopes follow existing safe recovery behavior without broad storage clearing or fabricated data.

Preserve current restrictions for account drafts, attempted/uncertain writes, and membership revisions after reload.
Read-only recovery remains read-only; serialized fields do not grant retry or mutation authority.
Retain truthful storage-unavailable feedback and do not promise cross-device or closed-tab draft resumption.
Stored historical zero must not be clamped or rewritten to satisfy initial-input validation.

### D7 — Uniform action and viewport contract

Uniformity means matching coordinates at the same viewport, text direction, safe-area conditions, and supported text scale.
Mirror logical inline positions for RTL; do not compare Hebrew physical x coordinates to English x coordinates.
Share frame slots and button variants instead of defining independent action layouts in individual screens.

- Back occupies a fixed-size top inline-start slot; reserve its space when no Back action exists.
- Guide Return adopts that slot. Preparation uses the same Back/return convention.
- Primary Next/Submit/Continue occupies a persistent footer slot outside the scrolling content card.
- Below the shared compact breakpoint, reserve two rows with secondary above primary, including an empty secondary slot.
- Above that breakpoint, reserve two columns with secondary at inline-start and primary at inline-end.
- The primary slot does not expand when the secondary action is absent.
- Use the existing shared responsive breakpoint and spacing vocabulary; specify final slot tokens once in the shared frame.
- Controls have at least 48 by 48 CSS pixels of hit area; Back and Close have shared dimensions across applicable screens.
- Allocate label capacity for both languages without clipping; at enlarged text, slots may grow consistently across screens.
- Primary, secondary, quiet, focus, hover, pending, and disabled states use shared variants.
- Status changes and disabled labels do not resize or relocate actions.
- Keep document scrolling off and one 100dvh viewport; long content and wide tables scroll within their owned content region.
- Preserve horizontal phase transitions and reduced-motion behavior.

Apply the contract to welcome actions, preparation, all questionnaire phases, joint question/advisory, summary/re-rating,
picker navigation, completion/recovery, utilities drawers, and the Persistence Gate as applicable.
A screen with no primary action retains the slot without inventing a new action.
Keep at most two workflow choices in the main action area; row editing/reordering belongs to its list context.
Secondary general-purpose tools remain in the accessible drawer.

The Unified Player retains Navigation Tree navigation and existing sovereign Finish placement/availability.
Do not add Player Back/Next controls for visual uniformity. Share applicable visual tokens and overlay controls.
Joint Yes/No and advisory actions move into the shared footer, retaining their current meanings.

### D8 — Overlay dismissal and accessibility

Provide a labelled Close control in the shared overlay-header inline-end slot.
Use the same component contract for utilities and Persistence Gate dismissal.
Close and Escape preserve work and restore focus to the invoker; neither means discard or Continue without saving.
Preserve existing busy/uncertain-operation guards. Reset cancellation retains its established safe choice and focus.
Do not bypass persistence/promotion locks to satisfy a visual rule.

On entering re-rating, focus its topic heading or first enabled input after loading.
On cancel or successful save, return to that topic's re-rating trigger; use the summary heading if unavailable.
For phase navigation, use the destination heading on first entry and a valid remembered control on a backward return.
Removal, Undo, reordering, validation, and help return each have deterministic focus behavior.
Keep inactive panels inert and hidden from assistive technology; preserve modal focus containment.

Name row controls with topic and position, including duplicate-name disambiguation and an empty-name fallback.
Associate validation text and scale endpoints with their controls. Announce moved priority and recovery without history leakage.
Localize disabled feedback; remove the hardcoded English status suffix and avoid adding layout-changing text inside buttons.
Use Event Manager, Integrating, Atomic Focus, polarity, and intensity consistently in authored product copy.

### D9 — Summary read recovery

Represent initial summary loading, ready, and unavailable states distinctly.
An unavailable initial read shows a localized explanation and explicit Retry while keeping Back available.
Retry performs a read only and does not replay rating, membership, finalization, or Finish mutations.
Keep existing post-save refresh recovery and exactly-once rating behavior intact.
Late reads from a replaced owner or inquiry cannot populate the summary.

### D10 — Delivery and compatibility

Keep the six approved refinement topics, delivered as complete web-level behavioral slices.
Each ticket includes UI/controller integration and its own tests; do not defer essential regression repair to the final ticket.
R01 delivers the fresh three-phase journey using current safe reload fallback to Listing with fields retained.
It must not serialize unsupported new destinations into the old envelope.
R02 adds reversible row removal/Undo and the complete backward addition journey.
R03 adds versioned phase restoration and validates the recovery/revision interactions.
R04 adopts shared actions; R05 completes accessibility and summary-read recovery; R06 verifies the assembled journey.
Introduce shared presentation support alongside existing callers and migrate affected callers while keeping each slice green.
Remove obsolete presentation paths only after their callers migrate. No runtime dependency change is planned.

## Testing Decisions

### Primary seam and prior art

Prefer the mounted application with real web providers and public engine actions as the highest behavior-test seam.
Observe rendered controls, focus, retained responses, public aggregate reads, and provider mutation counts.
Use existing questionnaire submission/navigation/reload, membership revision, durable priority, summary presentation,
identity/reset, promotion, and completion tests as prior art.
Use narrow controller tests only for unreachable stale callbacks, malformed envelopes, and deterministic failure injection.
Do not test component structure, private engine fields, or mirror the implementation with new mocks.

### Required behavioral matrix

- Fresh Guest and authenticated questionnaire: Listing -> Priority -> Rating -> actual joint question -> summary.
- No rating/order controls or enabled out-of-phase actions in Listing; no Add outside Listing.
- Initial 1 and 10, untouched intensity, polarity change, blank title, blank row, duplicate names, and long mixed-direction names.
- Rating reorder, Back through both prior phases, addition, removal/Undo, and preserved exact ID-to-response associations.
- Help/preparation return, language switch, reload by phase, version 1 migration, bad envelope, and unavailable session storage.
- Answered Yes and No followed by additions: fresh answer required; pure reorder does not request another answer.
- Failed/lost-response submission, revision conflict, pending writes, reset, owner/provider changes, and stale callbacks.
- Blind re-rating with genuine historical zero: no prefill or adjacent history, explicit Reveal, correct focus on entry/exit.
- Initial summary-read failure/retry separately from committed-rating refresh recovery.
- Uniform action geometry with one/two/no actions, pending/disabled state, long translations, and enlarged text.
- Hebrew/English, RTL/LTR, 320x568 and 1280x720, ordinary/reduced motion, keyboard-only control, and internal scrolling.
- Drawer and Persistence Gate Close/Escape, focus containment/return, reset cancellation, and pending-operation guards.
- Terminal NEMAR No -> Finish Anyway -> Persistence Gate/promotion -> confirmed completion without duplicate use counts.

### Evidence and release gates

Record exact commands, commit, environment, selected cases, failures, reruns, skips, and observed results in each Resolution.
Use existing root typecheck, lint, dependency, and test scripts plus affected web browser suites.
The final ticket runs the full root and Chromium suites against the assembled implementation.
Existing external-service tests may mutate isolated fixtures: execute only with current applicable authorization and environment.
Never treat unavailable remote or physical-device evidence as passing; record it as an unresolved verification requirement.
Do not delete unrelated remote data; no migrations or production schema changes are authorized by this specification.

The historical baseline reports 787 root tests and 205 Chromium cases; those counts are a coverage inventory, not a new pass.
Preserve their domain assertions while adapting old combined-entry interactions to the new phases.
Browser screenshots support review; geometry and keyboard assertions provide executable checks.
Compare action-slot bounds with a 1 CSS-pixel tolerance for layout rounding at matched conditions.
Physical keyboard/viewport and native screen-reader behavior require distinct manual evidence.

## Out of Scope

- Implementation in the specification/ticket generation turn.
- Changes outside `packages/pic-web` except refinement documentation/index maintenance.
- Engine/adapter/public-domain API changes, schema migrations, seed changes, and root dependency-lock edits.
- Removing committed symptoms, changing existing naming/renaming policy, and bulk historical re-rating.
- Cloud draft sync, general authenticated hydration, or making uncertain retained writes resumable from serialized data.
- Treatment content deletion or rewriting, new clinical guidance, practical-guide transcript work, or translation approval.
- Changes to authentication policy, ownership, promotion idempotency, Finish replay guards, or library success accounting.
- Mandatory drag-and-drop, automatic prioritization, automatic polarity assignment, and automatic group splitting.
- Player navigation redesign or adding Back/Next to its primary UI.

## Further Notes

### Authority and provenance

The user approved the preceding audit and explicitly requested this local suite without implementation.
That approval supplies the seam/breakdown confirmation required by the invoked synthesis skills.
Local publication overrides the skills' generic issue-tracker publication/default scratch-directory instructions.
No GitHub issue publication or implementation authorization is implied by the ready-for-agent document status.

The audit reference `wave-13-audit` identifies the report in this conversation; no matching repository artifact was found.
This specification captures its requirements and evidence limitations rather than linking to a nonexistent file.

### Audit traceability

| Audit item | Refinement owner |
| --- | --- |
| A1: Combined entry/rating/order and absent phase model | R01 |
| A2: Accidental blank row prevents completion | R02 |
| A3: Backward additions, preserved answers and strict entry boundary | R01, R02 |
| A4: Versioned recovery must understand the refined flow | R03 |
| A5: Action placement, dimensions, and visual variants differ | R04 |
| A6: Utilities/Persistence Gate dismissal differs | R04 |
| A7: Re-rating entry/cancel loses focus | R05 |
| A8: Repeated row labels lack topic context; disabled English suffix | R05 |
| A9: Initial summary read can remain loading without retry | R05 |
| A10: Test instability and complete integrated proof | R06 |

Audit evidence: dependency checks, typecheck, and lint passed; 644 of 646 selected local tests passed initially.
The two affected files passed 49/49 unchanged on a serial rerun. This was not a clean full-suite certification.
Four in-memory production Chromium journeys confirmed action drift and re-rating focus loss in both languages/sizes.
Remote parity, the complete historical browser suite, physical devices, and native assistive technology were not reverified.
These are prior observations; this documentation generation does not claim fresh implementation or test passes.

### Relationship to the original Wave 13

This suite supersedes the original unified-row initial-questionnaire presentation and action-placement expectations only.
The original nine tickets remain closed historical records; their acceptance evidence is not retroactively rewritten.
Preserve W13-02 durable priority, W13-03 renewed membership answer, W13-04 recovery safety, W13-05 blind re-rating,
W13-06 identity status, W13-07 approved education fallback, and W13-08 confirmed completion semantics.
The practical-copy exception and pending manual QA remain visible; W13-R does not close them by implication.

Applicable domain decisions are DEC-009/010/011, DEC-013/014/015, DEC-017, and DEC-018.
The initial-rating presentation exception is bounded by D3; it does not relax blind re-rating or Player Atomic Focus.

