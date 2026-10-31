# Wave 13 Ticket Index

**Date:** 2026-10-20 (Asia/Jerusalem).
**Updated:** 2026-10-29 (Asia/Jerusalem).
**Status:** Local work complete; W13-R01 through R05 closed, W13-R06 external release verification pending.
W13-01 through W13-09 remain closed for the original approved implementation scope.
W13-07 AC-01 and current Wave 13 manual QA remain explicitly pending under the accepted scope decisions.
W13-09's dependent AC-01 remains unchecked as an accepted scope exception, not a passed upstream criterion.

[Wave index](../INDEX.md) · [Approved specification](../specs/wave-13-spec.md) ·
[Content audit](../audits/wave-13-content-audit.md) · [Master wave index](../../INDEX.md)

This local suite is the requested publication target. The original suite's implementation authorization is historical.
The later continuous-orchestration charter permits independent W13-06 and W13-08 branches in parallel.
The user explicitly requested generation and commit before review, so no additional pre-generation interview is required.
The original implementation suite contains nine tickets; approved W13-07V is included inside W13-07.
The six W13-R tickets below are a separate refinement suite. Original tickets are not reopened.

## W13-R refinement tickets

[Refinement specification](../specs/w13-refinement-spec.md) · [Refinement DAG](../INDEX.md#w13-r-refinement-suite)

Published 2026-10-29 against audited baseline `6152e16`, using the approved conversation audit (`wave-13-audit`).
W13-R01 through R05 are done for local scope. R06 local implementation and complete authorized verification are finished.
Its overall closure is withheld for deferred remote/manual requirements under AC-09.
Implementation follows the current parallel charter: R02 -> R03 and R04 -> R05, then R06 convergence.
All implementation scope is inside `packages/pic-web`; ticket Resolution and index evidence are documentation exceptions.

- **[W13-R01](w13-r01-three-phase-questionnaire.md):** complete a fresh Listing → Priority → Rating journey.
  **Blocked by:** None. **Blocking:** W13-R02, W13-R04.
- **[W13-R02](w13-r02-reversible-editing-and-additions.md):** revisit the list, undo removals and safely add topics.
  **Blocked by:** W13-R01. **Blocking:** W13-R03, W13-R05.
- **[W13-R03](w13-r03-phase-recovery-and-migration.md):** restore supported phases and migrate legacy drafts safely.
  **Blocked by:** W13-R02. **Blocking:** W13-R06.
- **[W13-R04](w13-r04-uniform-actions-and-dismissal.md):** use predictable action placement and overlay dismissal.
  **Blocked by:** W13-R01. **Blocking:** W13-R05.
- **[W13-R05](w13-r05-accessible-rating-and-summary-recovery.md):** retain keyboard context and recover unavailable reads.
  **Blocked by:** W13-R02, W13-R04. **Blocking:** W13-R06.
- **[W13-R06](w13-r06-integrated-regression-and-readiness.md):** verify the integrated journey and publish readiness evidence.
  **Blocked by:** W13-R03, W13-R05. **Blocking:** None.

Each slice owns its tests and user-visible demonstration; R06 validates integration across all slices.
R02 and R04 run in isolated checkouts; the orchestrator coordinates shared files at integration.
Historical 787-test / 205-Chromium results do not certify this suite; record fresh results and retained exceptions in R06.

## Original Wave 13 dependency DAG

- **Ticket:** [W13-01][W13-01]
  **Status:** closed; implementation commit 8443a35.
  **End-to-end delivery:** Enter, rate and prioritize unified draft rows; commit once and reach the joint test
  **Blocked by:** None

- **Ticket:** [W13-02][W13-02]
  **Status:** closed; 64 files / 632 tests pass against the updated real schema, with no failures or skips.
  **End-to-end delivery:** Reorder topics and preserve priority through storage and promotion
  **Blocked by:** W13-01

- **Ticket:** [W13-03][W13-03]
  **Status:** closed; 66 files / 686 tests pass against the updated real schema, no failures or skips.
  **End-to-end delivery:** Add to an answered list and confirm the full revised list again
  **Blocked by:** W13-02

- **Ticket:** [W13-04][W13-04]
  **Status:** closed; 68 files / 711 real-schema tests and 26 Chromium journeys pass, both review axes pass.
  **End-to-end delivery:** Navigate backward through the questionnaire without losing work
  **Blocked by:** W13-01, W13-03

- **Ticket:** [W13-05][W13-05]
  **Status:** closed; implementation 81a31a8, final convergence 100b1d6; 787 root tests / 203 Chromium cases pass.
  **End-to-end delivery:** Review a clean priority list with an optional polarity view
  **Blocked by:** W13-01, W13-02

- **Ticket:** [W13-06][W13-06]
  **Status:** closed; 587 root tests and 11 targeted browser cases pass; see ticket Resolution.
  **End-to-end delivery:** Show a personal greeting and accurate account state in the drawer
  **Blocked by:** None

- **Ticket:** [W13-07][W13-07]
  **Status:** closed, 100b1d6; approved r1/video fallback. AC-01 remains pending verified practical copy.
  **End-to-end delivery:** Learn PIC through a welcome page, text guide and official video
  **Blocked by:** W13-04

- **Ticket:** [W13-08][W13-08]
  **Status:** closed, 100b1d6; confirmed completion/recovery and preserved catalog; final root/browser gates pass.
  **End-to-end delivery:** Return clearly after Finish while preserving all treatment content
  **Blocked by:** None

- **Ticket:** [W13-09][W13-09]
  **Status:** closed, implementation 8401180, verified closure 5b2dc1f; 787 root tests / 205 Chromium cases pass.
  Accepted pending manual QA and the dependent content exception remain explicitly recorded.
  **End-to-end delivery:** Prove the complete Wave 13 journeys and deliver the reviewed handoff
  **Blocked by:** W13-04, W13-05, W13-06, W13-07, W13-08


[W13-01]: w13-01-instant-questionnaire-and-initial-rating.md
[W13-02]: w13-02-durable-manual-priority.md
[W13-03]: w13-03-renewed-joint-answer-after-addition.md
[W13-04]: w13-04-reversible-questionnaire-and-recovery.md
[W13-05]: w13-05-clean-summary-and-polarity-view.md
[W13-06]: w13-06-drawer-greeting-and-identity.md
[W13-07]: w13-07-welcome-text-guide-and-video.md
[W13-08]: w13-08-post-finish-routing-and-content-hygiene.md
[W13-09]: w13-09-integrated-journeys-and-wave-handoff.md
[H13-03]: ../handoffs/w13-04-verified-and-w13-05-entry.md
[H13-current]: ../handoffs/wave-13-final-handoff.md

```mermaid
flowchart LR
  T01[W13-01 Entry and initial rating] --> T02[W13-02 Durable priority]
  T02 --> T03[W13-03 Renewed joint answer]
  T01 --> T04[W13-04 Reversible navigation]
  T03 --> T04
  T01 --> T05[W13-05 Summary and polarity view]
  T02 --> T05
  T04 --> T07[W13-07 Welcome text and video]
  T04 --> T09[W13-09 Integrated verification]
  T05 --> T09
  T06[W13-06 Drawer identity] --> T09
  T07 --> T09
  T08[W13-08 Completion routing] --> T09
```

W13-04 lists W13-01 explicitly for its draft contract even though W13-03 also depends on it.
W13-05 needs entry/rating and order, not the renewed-answer implementation.
W13-06 and W13-08 have no functional ticket prerequisites; independent dispatch is authorized by the later charter.
W13-07 depends on reversible navigation, not on account greeting or polarity presentation.
W13-09 lists the final dependency frontier; W13-01/02/03 are transitively required.

Suggested serial order is 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09.
The later continuous-orchestration charter permits independent branches; the dependency DAG remains unchanged.
Shared composition, dictionary and storage owners must not receive simultaneous conflicting edits.

## Vertical slicing and mapping from the earlier proposed breakdown

The original proposal was repackaged as vertical slices. The approved unified-row refinement now updates W13-01.
Use the current ticket scope with the requested
to-tickets methodology: each numbered ticket demonstrates user-visible behavior across all layers it touches.

| Earlier proposed area | Owning generated ticket |
| --- | --- |
| W13-01 semantics/copy and W13-04 entry | W13-01 entry; W13-07 practical guide/copy approval |
| W13-02 engine order and W13-03 storage/promotion | W13-02 complete durable-priority slice |
| Revised membership and renewed joint answer | W13-03 complete atomic revision slice |
| W13-05 Back/rating/summary | W13-01 initial rating; W13-04 Back; W13-05 summary/blind re-rating |
| W13-06 personalized drawer | W13-06 |
| W13-07 introduction/guide and W13-07V video | W13-07, including the now-approved video container |
| W13-08 content hygiene | W13-08 routing correction and content-preserving evidence |
| W13-09 wave closure | W13-09 |

The preflight copy of the earlier specification is preserved under the wave's archive.
Use this ticket index for current ticket IDs and blocking edges.

## Requirement coverage

| Requirement | Owner(s) |
| --- | --- |
| Supplied introduction, optional title, immediate input, progressive loop | 01 |
| Initial 1–10 versus historical/re-rating 0–10 | 01, 05 |
| Local draft priority; durable Guest/account and promotion continuity | 01, 02 |
| Fresh full-list joint answer after an addition; sovereign No | 03 |
| Universal questionnaire Back and draft preservation | 04 |
| Clean list; no totals; optional polarity view; blind integrity | 05 |
| Greeting and accurate identity distinct from saved state | 06 |
| Welcome, Sigal/PIC background, source-based text, YouTube container | 07 |
| Routing-based content hygiene; exact deletion gate | 08 |
| Integrated bilingual, persistence, accessibility and recovery evidence | 09 |

## Content and environment gates

- W13-07 r1 introductions and the Scope 2 / AC-08 video fallback were explicitly human approved on 2026-10-27.
  AC-01 remains pending verified practical copy/transcript. The accepted exception permits convergence, not an AC pass.
- Actual official embedded playback was verified; see the copy-review artifact. No caption/translation promise is shipped.
- W13-02/03 require authorized isolated database evidence. The user permits cleanup only of same-run fixture UUIDs.
- Physical/native checks remain explicitly visible in W13-09. A prior-wave manual-QA waiver is not automatically inherited.
- W13-09 source is 8401180; the [final handoff][H13-current] records passing gates and preserved limitations.
  Earlier verified checkpoints remain historical. The latest user directive explicitly permits the pending manual record.

## Execution checkpoint protocol

Preflight and the suite were approved. The user's unified-row refinement supersedes W13-01's separate rating pass.
Complete each atomic ticket, run the specified gates, record every AC in Resolution and commit before proceeding.
At context capacity, stop with a clean verified checkpoint and state the exact next ticket and remaining gates.
Content deletion and existing-row deletion remain prohibited without target-specific approval.

## Current verification authority (2026-10-29)

The user subsequently directed: skip remote network authentication tests for now and proceed with local mounted
application suites and local browser tests inside `packages/pic-web`. Record unavailable remote integration gates
as unresolved verification requirements in each Resolution. Do not request a signup address or run remote suites.
This later directive supersedes the original full-root/remote execution gate for the current implementation pass.
Local implementation completion does not certify remote integration or overall product readiness.

## Parallel execution authority (current user charter)

R01 is closed at 626d2b4 (checkpoint HEAD 2749e51). Dispatch R02 and R04 in isolated checkouts.
Branch A executes R02 then R03. Branch B executes R04 then R05. Converge at R06 after both branches complete.
R05 may start independent summary/focus work after R04; its removal/Undo integration criteria still need R02 integrated.
The original functional R02 -> R05 edge remains a final acceptance dependency, not a prohibition on independent work.
The prior local-only verification instruction persists; remote network/auth gates remain unresolved requirements.
A generic full-root npm test checkpoint command does not silently restore the specifically deferred remote scenarios.

### Isolation and shared modules

Each branch has one isolated Git worktree beneath the ignored workspace .scratch directory.
R02 owns draft logic and questionnaire corrections; R04 owns shared frame/action/overlay layout.
Both may adapt questionnaire screen callers in their own checkouts. The orchestrator integrates both edits deliberately,
resolving shared SymptomAddStep/message/test-helper changes without dropping either branch's semantics.
Do not cherry-pick or alter the other checkout. No engine, adapter, SQL, seed, dependency or lockfile edits.
Browser runners share ports 4173/4174: obtain the orchestrator's execution slot before launching a browser suite.
All six original briefs are available. Per-ticket branch briefs and the ownership ledger supplement their frozen quotes.

## Historical R02/R04 verified frontier

R02 and R04 are closed for the authorized local scope. R03 and R05 are ready to execute in parallel; R06 awaits both.
Root stopped at this clean frontier under the requested context-safety protocol; no R03/R05 agent was dispatched.

- [R02/R04 verification and review](../audits/w13-r02-r04-verification-and-review.md)
- [R02/R04 parallel checkpoint and next entry](../handoffs/w13-r02-r04-parallel-checkpoint.md)

## R03/R05 execution frontier (2026-10-30)

The current user authorizes R03 and R05 in parallel from verified main checkpoint 7a653ec.
R01/R02/R04 are closed for local scope. After both new tickets pass review and integration, proceed directly to R06.
The earlier local-only verification restriction persists; full-root remote/network authentication remains deferred.
Use exact filename and embedded-describe exclusions; do not copy real .env files into worktrees.
Each branch owns an isolated checkout. R03 owns recovery/phase persistence; R05 owns accessibility/summary recovery.
Preserve stable data-navigation-focus tokens when changing accessible names; coordinate shared caller/composition edits.
The orchestrator resolves shared files at convergence, owns main/indexes and serializes browser ports 4173/4174.
All source must be frozen during final gates; save logs in the checkout's ignored .scratch directory.

## Final refinement handoff

Verified implementation `685e8fc`: 525 local tests passed, five embedded remote filtered, 261/261 Chromium,
and root typecheck/lint/dependency checks passed. No local implementation remains to resume.
Use the [master platform-transition handoff](../handoffs/w13-r-final-handoff.md) for source/evidence and the exact open gates.
