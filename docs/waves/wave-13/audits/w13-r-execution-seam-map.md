# W13-R execution seam map

**Date:** 2026-10-29. **Baseline:** 6152e16. **Authority:** current user implementation charter.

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

## Inventory and execution

The current parallel user charter below supersedes the original serial execution order.
Functional edges remain R01->R02/R04; R02->R03/R05; R04->R05; R03/R05->R06.
Shared-file writes are isolated by worktree; the orchestrator owns convergence and conflict resolution.
All six spawn briefs are prepared before dispatch. The current user charter supersedes documentation-only execution gates.

## Seams

| Seam | Existing public boundary | Owner | Risk and disposition |
| --- | --- | --- | --- |
| Draft/UI | store/actionsFor -> useQuestionnaire | R01/R02 | Must-fix: phase guards and stable IDs |
| Navigation | navigation store/actions -> frame/router | R01/R03 | Must-fix: Back, settlement and generation |
| Submission | complete composition-root submissions | R01/R02 | Must-fix: frozen retry payload |
| Recovery | web recovery envelope -> controllers | R03 | Must-fix: no serialized retry authority |
| Frame | TherapeuticScreenFrame -> screens | R04 | Should-fix: matching reserved slots |
| Summary | read/rating -> public GroupEngine | R05 | Must-fix: read-only Retry and blind focus |
| Integration | mounted app/provider/browser transport | R06 | Must-fix: retain IDs and write counts |

## Testing boundaries and safety

Approved spec Testing Decisions confirms mounted application/public engine/provider seams.
Controller probes are limited to stale callbacks, envelope validation and otherwise inaccessible failure injection.
Use /implement and /tdd: record red before green for each behavioral slice; do not weaken domain assertions.
No engine, adapter, schema, seed, root lockfile or dependency edits. Engine/adapter dedup sweep is read-only.
Remote tests use existing isolated fixtures and same-run cleanup only, per docs/testing/supabase-remote-testing.md.
The earlier full npm test instruction was superseded by the local-only directive above; no migrations are authorized.
Keep secrets out of output and TLS enabled. Missing remote access is an unresolved gate, never a passing skip.
R01 retains safe Listing reload fallback; exact phase recovery is deliberately deferred to R03.
R02 owns removal/Undo and complete answered-list additions, so R01 does not claim these behaviors.

## Gates and checkpoint

Every slice includes targeted tests, browser proof, typecheck, lint, dependency checks and two-axis review.
At a clean checkpoint run full npm test, record results, close only satisfied criteria, and commit with [W13-Rnn].
Monitor context; finish the active slice before stopping around 80-85 percent capacity.
Retain historical practical-copy and manual-QA exceptions. Report native/manual limits separately.

## Preflight observations

The sanitized Supabase connectivity check passed with network access on 2026-10-29: expected tables/columns and promotion RPC
were present. The default restricted-network invocation failed before that successful check; no TLS bypass was used.
This is connectivity evidence only, not a test-suite result.

Read-only normalization/port-shaping sweep: engine `normalizeInViewUnit` and `normalizeGroupRevision` are already shared
by the Local Guest and Supabase adapters; Local Guest also uses the engine's group-save, order and membership helpers.
No new engine/adapter normalization or shaping code is required by the refinement, so those modules remain read-only.
Repeat the changed-code sweep before final closure to ensure web changes did not duplicate these rules.

## Briefs

- [W13-R01](../briefs/w13-r01-three-phase-questionnaire.md)
- [W13-R02](../briefs/w13-r02-reversible-editing-and-additions.md)
- [W13-R03](../briefs/w13-r03-phase-recovery-and-migration.md)
- [W13-R04](../briefs/w13-r04-uniform-actions-and-dismissal.md)
- [W13-R05](../briefs/w13-r05-accessible-rating-and-summary-recovery.md)
- [W13-R06](../briefs/w13-r06-integrated-regression-and-readiness.md)

### Strict local test selection

Filename exclusions alone are insufficient: promote-path.test.ts embeds five remote integration cases.
Run node node_modules/vitest/vitest.mjs run packages/pic-web/src with both filename exclusions
(--exclude "**/*.remote.test.*" and --exclude "**/happy-path-e2e.test.tsx") plus
--testNamePattern "^(?!.*promote path remote integration)" and --maxWorkers=2.
Record filtered remote cases distinctly from unavailable or failed local tests; do not execute their setup hooks.
