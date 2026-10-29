# W13-R02/R04 verification and independent review

**Date:** 2026-10-29 (Asia/Jerusalem). **Scope:** local implementation and caller convergence only.
R03/R05/R06, remote integration and product readiness are not certified by this record.

## Source and outcome

R02 source commits 7e84929/ac4d76c were integrated as 77e355e/6392e31 and closed locally in 23861c4.
R04 source 5d77a79 was integrated as 3e436ca. Final main test-only repair is cae193d.
The sole manual source conflict was SymptomAddStep: retain R02 removed-row/Undo/focus state, adopt R04 shared footer,
and transfer the Add button ref to the secondary FrameAction with its explicit native form association.
Core message dictionaries merged automatically. Both review axes checked the final bridge.

R02 provides reversible uncommitted removal/Undo, strict Listing entry and renewed-answer authority safety.
R04 provides reserved Back/footer/Close slots, shared 48px controls, safe dismissal and explicit focus-invoker ownership.
Gate focus is captured synchronously before Finish awaits, scoped by owner/generation, and validated on restoration.
No engine, adapter, SQL, seed, dependency or lockfile change was made. Existing public normalization remains shared.

## Final main gates

| Gate | Result |
| --- | --- |
| Strict local pic-web mounted/unit suite | 49 files / 498 passed / 5 remote cases filtered; 100.81s; exit 0 |
| Selected Chromium caller convergence | 40/40 passed; 1.3m; exit 0 |
| Root typecheck and lint | Pass; isolated .scratch worktree copies excluded from lint |
| Engine dependency graph | 76 modules / 215 dependencies; zero violations |
| Web dependency graph | 812 modules / 1918 dependencies; zero violations |
| Final affected test-repair subset | 2 files / 52 passed; 57.19s |

Chromium convergence covers questionnaire correction, membership and durable priority, uniform action/completion slots,
and modal dismissal in both languages. Synthetic public configuration uses fixture.invalid; HTTP transport is intercepted.
The runtime is identical before and after cae193d, which changes only waits/time budgets in two test files.

## Branch evidence and failures

R02 final branch gate: 495 local tests, 5 filtered; eight browser cases; typecheck/lint/dependency checks pass.
An independent Spec review found an old joint-answer callback surviving membership removal/Undo. Red probes reproduced it.
The correction gates fresh answer/edit-entry callbacks by phase epoch and revokes provisional review on membership edits,
while retaining frozen recovery closures. The Standards Undo-availability duplication was also removed from the component.

R04 final branch gate: 492 local tests, 5 filtered; eight repeated dismissal cases and 28 affected safety/journey cases pass.
Earlier geometry matrices and actual journeys covered reserved absent/one/two actions, RTL/LTR and enlarged text.
Broad browser runs were not clean: 74 cases had 63 pass/11 fail; later 78 had 77 pass/1 fail, then 76 pass/2 focus failures.
The focus diagnostic reproduced 4 failures/8 cases and identified the Terminal NEMAR heading as the incorrect invoker.
A deterministic mounted test paused public saveGuestSessionGate and moved focus before opening: red then green.
After the UI-context fix, repeat 8 and affected 28 passed; unchanged geometry was not falsely reported as rerun.
Gate reset assertions now await zero dialogs before the same exact storage-null assertion; no reset policy changed.

The first main mounted convergence run was 495 pass/3 fail/5 filtered, 153.73s. One query expired during an outgoing inert
panel; two multi-screen tests hit 5s budgets. The repair uses a bounded 5s joint-control wait and 15s scenario budgets.
All persistence, ownership, history, duplicate and frozen-request assertions remain. The final 498-test gate passes.
Root unqualified lint initially scanned nested isolated checkouts and failed config discovery; excluding .scratch copies
restores linting of the actual main source without changing configuration or rules.

## Standards

Independent R02 Standards review found no hard violation; its Undo-availability heuristic was fixed and rechecked clear.
Independent R04 Standards review, focus-context recheck, manual footer bridge and final test-only repair all report clear.
No ref/native-form, scope-lifetime, dependency-cycle, stale restoration or assertion-weakening finding remains.

## Spec

Independent R02 Spec review's stale-answer P2 is closed and rechecked, with frozen retry identity retained.
Independent R04 D7/D8 review and focused invoker-context recheck are clear, including existing Player/joint exceptions.
Final caller convergence and bounded test-only repair were separately rechecked without findings.

## Limits and artifacts

Strict local selection excludes *.remote.test.*, happy-path-e2e.test.tsx and the embedded promote-path remote describe.
The five remote cases are filtered, not successful local tests. R01's earlier 494-test scope correction remains recorded.
Remote auth/persistence/promotion, full-global R06 regression and physical/native QA remain unresolved requirements.
The original practical-copy/transcript exception remains open. No fresh full npm test success is claimed.

Main ignored logs: .scratch/r02-r04-final-local-repair.log and .scratch/r02-r04-affected-repair.log.
Browser log: .scratch/r02-r04-main-browser-1793308954711.log.
Failed main log: .scratch/r02-r04-main-local-1793308954711.log.
R04 branch recoverable commands and red/green logs remain in .scratch/w13-r04/.scratch/r04-evidence/.
A Hebrew 320px Rating screenshot was visually reviewed for fixed Back/footer and internal card scrolling.
