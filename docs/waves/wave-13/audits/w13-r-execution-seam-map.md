# W13-R execution seam map

**Date:** 2026-10-29. **Baseline:** 6152e16. **Authority:** current user implementation charter.

## Inventory and execution

R01 -> R02 -> R03 -> R04 -> R05 -> R06 is the authorized serial execution order.
Functional edges remain R01->R02/R04; R02->R03/R05; R04->R05; R03/R05->R06.
Only the active ticket owns shared files. No simultaneous implementation writers.
All six spawn briefs are prepared before dispatch. The current user charter supersedes documentation-only execution gates.

## Seams

| Seam | Existing public boundary | Owner | Risk and disposition |
| --- | --- | --- | --- |
| Draft -> UI | questionnaire store/actionsFor -> useQuestionnaire -> SymptomAddStep | R01, then R02 | Must-fix: phase guards, stable IDs |
| Presentation -> navigation | questionnaire navigation store/actions -> screen frame/router | R01, then R03 | Must-fix: Back/settlement/generation |
| Draft -> domain | complete createSubmission/revision submission in composition root | R01/R02 | Must-fix: preserve frozen retry payload |
| Recovery -> draft/navigation | versioned web recovery envelope and public controllers | R03 | Must-fix: no serialized retry authority |
| Frame -> screens | TherapeuticScreenFrame and existing action/button vocabulary | R04 | Should-fix: matching reserved action slots |
| Summary -> public engine | summary read/rating flow and public GroupEngine actions | R05 | Must-fix: read-only Retry, blind focus |
| Integration -> repositories | mounted application/provider fixtures and existing browser transport | R06 | Must-fix: retain IDs/write counts |

## Testing boundaries and safety

Approved spec Testing Decisions confirms mounted application/public engine/provider seams.
Controller probes are limited to stale callbacks, envelope validation and otherwise inaccessible failure injection.
Use /implement and /tdd: record red before green for each behavioral slice; do not weaken domain assertions.
No engine, adapter, schema, seed, root lockfile or dependency edits. Engine/adapter dedup sweep is read-only.
Remote tests use existing isolated fixtures and same-run cleanup only, per docs/testing/supabase-remote-testing.md.
The user's explicit full npm test instruction authorizes those existing suites; no migrations are needed or authorized.
Keep secrets out of output and TLS enabled. Missing remote access is an unresolved gate, never a passing skip.
R01 retains safe Listing reload fallback; exact phase recovery is deliberately deferred to R03.
R02 owns removal/Undo and complete answered-list additions, so R01 does not claim these behaviors.

## Gates and checkpoint

Every slice includes targeted tests, browser proof, typecheck, lint, dependency checks and two-axis review.
At a clean checkpoint run full npm test, record results, close only satisfied criteria, and commit with [W13-Rnn].
Monitor context; finish the active slice before stopping around 80-85 percent capacity.
Retain historical practical-copy and manual-QA exceptions. Report native/manual limits separately.

## Briefs

- [W13-R01](../briefs/w13-r01-three-phase-questionnaire.md)
- [W13-R02](../briefs/w13-r02-reversible-editing-and-additions.md)
- [W13-R03](../briefs/w13-r03-phase-recovery-and-migration.md)
- [W13-R04](../briefs/w13-r04-uniform-actions-and-dismissal.md)
- [W13-R05](../briefs/w13-r05-accessible-rating-and-summary-recovery.md)
- [W13-R06](../briefs/w13-r06-integrated-regression-and-readiness.md)
