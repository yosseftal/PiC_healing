# Wave 13 — Questionnaire, priority, onboarding and content hygiene

[All waves](../INDEX.md)

## Original implementation checkpoint

W13-01 through W13-09 are closed for the approved implementation scope, verified 2026-10-28.
Final source: 8401180; verified closure: 5b2dc1f. All 787 root tests and 205 Chromium cases pass.
Typecheck, lint and dependency checks pass.
Pending Manual QA Verification for Wave 13 is explicitly recorded under the current user directive.
W13-07 uses the approved fallback; AC-01 remains pending verified practical copy/transcript, not marked passed.
The dependent W13-09 AC-01 also remains unchecked as an accepted scope exception.

## W13-R refinement suite

Published 2026-10-29 against audited baseline `6152e16`.
Status: **All local implementation and verification complete; R01–R05 closed, R06 external readiness requirements pending**.
The approved audit is the preceding conversation report (`wave-13-audit`); it is not a separate repository artifact.
The refinement replaces the combined entry/rating flow with Listing → Priority → Rating and preserves engine contracts.
Original ticket closures and evidence above remain historical; they do not certify this refinement.
Implementation authorized by the current parallel charter: R02 -> R03 and R04 -> R05, then R06 convergence.

- [Refinement specification](specs/w13-refinement-spec.md): behavior, seams, accessibility and verification contracts.
- [W13-R01](tickets/w13-r01-three-phase-questionnaire.md): complete the fresh three-phase questionnaire. No blockers.
- [W13-R02](tickets/w13-r02-reversible-editing-and-additions.md): reversible editing, Undo and additions. Blocked by R01.
- [W13-R03](tickets/w13-r03-phase-recovery-and-migration.md): phase recovery and migration. Blocked by R02.
- [W13-R04](tickets/w13-r04-uniform-actions-and-dismissal.md): uniform actions and dismissal. Blocked by R01.
- [W13-R05](tickets/w13-r05-accessible-rating-and-summary-recovery.md): focus and read recovery. Blocked by R02, R04.
- [W13-R06](tickets/w13-r06-integrated-regression-and-readiness.md): integrated regression and readiness. Blocked by R03, R05.

```mermaid
flowchart LR
  R01[W13-R01 Three-phase questionnaire] --> R02[W13-R02 Reversible editing]
  R01 --> R04[W13-R04 Uniform actions]
  R02 --> R03[W13-R03 Phase recovery]
  R02 --> R05[W13-R05 Accessible recovery]
  R04 --> R05
  R03 --> R06[W13-R06 Integrated readiness]
  R05 --> R06
```

R06 requires all earlier slices transitively. R04 only requires R01; R05 needs both revised navigation and shared actions.
The current charter uses isolated R02/R04 branches; shared-file changes converge under one orchestrator.
Each ticket must deliver a tested user journey; R06 checks their integration rather than postponing earlier ticket tests.
Every ticket records scope, acceptance criteria, Definition of Done, test evidence, dependency edges and an empty Resolution.

The original 787 root tests and 205 Chromium cases are historical baselines, not new execution results.
The audit's selected local run had two initial failures that passed unchanged on serial retry; retain that distinction.
R06 must report actual results and preserve pending practical-copy and manual-QA exceptions without marking them passed.

## Specifications

- [wave-13-spec.md](specs/wave-13-spec.md)
- [w13-refinement-spec.md](specs/w13-refinement-spec.md)

## Tickets

- [Current ticket suite and DAG](tickets/INDEX.md)

## Audits

- [wave-13-content-audit.md](audits/wave-13-content-audit.md)
- [Execution seam map](audits/wave-13-execution-seam-map.md)
- [Remaining execution and model-selection plan](audits/w13-remaining-execution-plan.md)
- [W13-01 implementation review](audits/w13-01-implementation-review.md)
- [W13-06 implementation review](audits/w13-06-implementation-review.md)
- [W13-02 persistence contract](audits/w13-02-contract-proposal.md)
- [W13-02 SQL preparation and coordinated rollout](audits/w13-02-sql-rollout-review.md)
- [W13-02 implementation review and verification frontier](audits/w13-02-implementation-review.md)
- [W13-03 atomic membership and renewed-answer contract](audits/w13-03-membership-contract.md)
- [W13-03 implementation review and database verification frontier](audits/w13-03-implementation-review.md)
- [W13-04 presentation navigation and versioned draft contract](audits/w13-04-navigation-contract.md)
- [W13-04 implementation and independent review](audits/w13-04-implementation-review.md)

- [Parallel ownership and convergence contract](audits/w13-parallel-convergence-contract.md)
- [W13-05 implementation review](audits/w13-05-implementation-review.md)
- [W13-07 copy approval and real embed](audits/w13-07-copy-review.md)
- [W13-07/08 integration review and final evidence](audits/w13-07-08-implementation-review.md)
- [W13-08 production reproduction and inventory](audits/w13-08-routing-reproduction.md)

- [W13-09 verification and independent review](audits/w13-09-verification-and-review.md)
- [W13-09 manual QA ledger](audits/w13-09-manual-qa.md)

## Handoffs

- [Verified W13-01 checkpoint and exact resume instructions](handoffs/w13-01-checkpoint.md)
- [Verified W13-06 checkpoint and active W13-02 entry](handoffs/w13-06-checkpoint.md)
- [W13-02 reviewed implementation: manual SQL application and exact resume](handoffs/w13-02-manual-apply-checkpoint.md)
- [W13-02 verified closure and active W13-03 entry](handoffs/w13-02-verified-and-w13-03-entry.md)
- [Historical W13-03 manual-application checkpoint](handoffs/w13-03-manual-apply-checkpoint.md)
- [W13-03 verified closure and W13-04 entry](handoffs/w13-03-verified-and-w13-04-entry.md)
- [Historical W13-04 verified checkpoint and W13-05 entry](handoffs/w13-04-verified-and-w13-05-entry.md)

- [Verified parallel checkpoint and W13-09 entry](handoffs/w13-parallel-checkpoint-and-w13-09-entry.md)

- [Final implementation and verification handoff](handoffs/wave-13-final-handoff.md)

## Briefs and preserved checkpoints

- [wave-13-spec-before-ticket-generation.md](archive/wave-13-spec-before-ticket-generation.md)
- [Specification before unified-row refinement](archive/wave-13-spec-before-unified-row-refinement.md)
- [W13-01 before unified-row refinement](archive/w13-01-before-unified-row-refinement.md)
- Execution briefs: one file per ticket under `briefs/`, named after the corresponding ticket file.

Historical text keeps its original status and time context. Directory placement is navigation, not new authority.
Use the [relocation ledger](../RELOCATION.md) to resolve old paths from code comments or historical citations.

## Refinement execution

- [W13-R execution seam map](audits/w13-r-execution-seam-map.md)
- All six ticket spawn briefs are under `briefs/`, using the corresponding refinement ticket filename.

## Current verification authority (2026-10-29)

The user subsequently directed: skip remote network authentication tests for now and proceed with local mounted
application suites and local browser tests inside `packages/pic-web`. Record unavailable remote integration gates
as unresolved verification requirements in each Resolution. Do not request a signup address or run remote suites.
This later directive supersedes the original full-root/remote execution gate for the current implementation pass.
Local implementation completion does not certify remote integration or overall product readiness.

- [W13-R01 verification and independent review](audits/w13-r01-verification-and-review.md)
- [W13-R01 verified checkpoint and R02 entry](handoffs/w13-r01-checkpoint.md)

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

- [R02/R04 verification and review](audits/w13-r02-r04-verification-and-review.md)
- [R02/R04 parallel checkpoint and next entry](handoffs/w13-r02-r04-parallel-checkpoint.md)

- [R03/R05 verification and independent review](audits/w13-r03-r05-verification-and-review.md)

## R03/R05 execution frontier (2026-10-30)

The current user authorizes R03 and R05 in parallel from verified main checkpoint 7a653ec.
R01/R02/R04 are closed for local scope. After both new tickets pass review and integration, proceed directly to R06.
The earlier local-only verification restriction persists; full-root remote/network authentication remains deferred.
Use exact filename and embedded-describe exclusions; do not copy real .env files into worktrees.
Each branch owns an isolated checkout. R03 owns recovery/phase persistence; R05 owns accessibility/summary recovery.
Preserve stable data-navigation-focus tokens when changing accessible names; coordinate shared caller/composition edits.
The orchestrator resolves shared files at convergence, owns main/indexes and serializes browser ports 4173/4174.
All source must be frozen during final gates; save logs in the checkout's ignored .scratch directory.

## Final refinement local checkpoint (2026-10-31)

Verified implementation: `685e8fc2fbdd3bd62731ffc9cd0006eb16bda624`.
525 local tests in 49 files passed; five embedded remote cases were filtered. Full Chromium: 261/261 in 32 files,
two workers, zero retries. Root typecheck, lint and all-workspace dependency checks passed.
R06 remains open only for unresolved release requirements; no authorized local implementation remains.
Remote auth/integration, physical/native QA and inherited practical-copy approval remain separately pending.

- [Master platform-transition handoff](handoffs/w13-r-final-handoff.md): exact source, status matrix, logs and resume protocol.
- [R06 Resolution](tickets/w13-r06-integrated-regression-and-readiness.md): AC evidence and full failure/rerun provenance.
