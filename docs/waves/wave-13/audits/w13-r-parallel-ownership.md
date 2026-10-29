# W13-R parallel ownership and convergence

**Baseline:** checkpoint 2749e51; R01 implementation 626d2b4.
**Authority:** current user parallel orchestration charter; local verification scope persists.

## Branch A

R02 owns questionnaire-draft.ts, SymptomAddStep.tsx and their correction/revision/focus tests and messages.
R03 follows R02 and owns the v2 web recovery envelope, migration validation, retained phase/help/focus and reload evidence.
Use a deep-reasoning agent. Preserve stable IDs, committed immutable rows, historical zero and frozen retry authority.

## Branch B

R04 owns frame/action CSS/components, adopted screen/overlay integration and geometry/dismissal tests.
R05 follows R04 and owns accessible naming, keyboard context and initial summary read recovery.
Use a UI-focused agent. Main Player navigation remains Navigation Tree; do not invent Back/Next.

## Shared interfaces and convergence risks

- Must-fix: SymptomAddStep's footer migration must retain R02 removal/Undo and phase guards.
- Must-fix: message and browser-helper integration must preserve both branches' bilingual labels and test assertions.
- Must-fix: R05 removal/Undo focus acceptance is verified after R02 lands even if independent summary work starts earlier.
- Must-fix: do not run two browser global setups concurrently on shared loopback ports.
- Should-fix: use one shared frame slot API; do not duplicate geometry in each screen.

Root owns main checkout, indexes, atomic integration commits, independent review and evidence handoffs.
Agents own only their isolated checkout and active ticket; no commit on main and no out-of-scope edits.
Snapshot each completed branch into a [W13-Rnn] commit; root reviews and integrates without history rewriting.
Targeted tests belong to each ticket; full local mounted/browser regression follows convergence as needed.
Remote authentication/integration and physical/native QA are unresolved; never label them passing.

### Strict local test selection

Filename exclusions alone are insufficient: promote-path.test.ts embeds five remote integration cases.
Run node node_modules/vitest/vitest.mjs run packages/pic-web/src with both filename exclusions
(--exclude "**/*.remote.test.*" and --exclude "**/happy-path-e2e.test.tsx") plus
--testNamePattern "^(?!.*promote path remote integration)" and --maxWorkers=2.
Record filtered remote cases distinctly from unavailable or failed local tests; do not execute their setup hooks.
