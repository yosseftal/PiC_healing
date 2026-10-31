# W13-R master platform-transition handoff

**Updated:** 2026-10-31, Asia/Jerusalem. This document supersedes earlier refinement resume instructions.

## Executive summary and Git checkpoint

The authorized local implementation and verification are complete. R01–R05 are CLOSED for local scope.
R06 remains IN-PROGRESS solely for deferred release requirements; all its local work is complete.
Overall release readiness is withheld; deferred external and manual requirements are not successful gates.

- Original audited source: `6152e16`; verified R01/R02/R04 baseline: `7a653ec`.
- **Final verified implementation SHA:** `685e8fc2fbdd3bd62731ffc9cd0006eb16bda624` on `main`.
- Verification checkout commit: `328677d249c4821db1b2e2357c96c6e812f71bae`; its web tree is identical to main
  (`git diff --exit-code 328677d HEAD -- packages/pic-web` passed after integration).
- R03 integration: `e8bc5b6`; R05 integration: `e0c22fb`; local closure: `9bfdb16`.
- R06 checkout base: `9bfdb16`; its final work is committed at `328677d` and the checkout is clean.
- The main tracked working tree is clean at the committed documentation checkpoint; ignored evidence is retained.
- No push was performed. Cached `origin/main` is `6152e16`; local refinement commits are ahead of that reference.
  This describes the local tracking reference, not a newly fetched remote state.

The implementation SHA above identifies the exact verified code. The final documentation checkpoint is the commit
containing this handoff; its full SHA is also reported in the delivery response and portable bundle. Resolve it with:

```sh
git log -1 --format=%H -- docs/waves/wave-13/handoffs/w13-r-final-handoff.md
git rev-parse HEAD
git status --porcelain
```

## Ticket completion matrix

All source paths below are relative to the actual repository root, not its parent workspace.

| Ticket | Status | Implementation and evidence |
| --- | --- | --- |
| R01 | CLOSED, local scope | `626d2b4`; [Resolution](../tickets/w13-r01-three-phase-questionnaire.md). |
| R02 | CLOSED, local scope | `77e355e`/`6392e31`; [Resolution](../tickets/w13-r02-reversible-editing-and-additions.md). |
| R03 | CLOSED, local scope | `e8bc5b6`; 510 local + 10 Chromium; [Resolution][r03]. |
| R04 | CLOSED, local scope | `3e436ca`/`cae193d`; [Resolution](../tickets/w13-r04-uniform-actions-and-dismissal.md). |
| R05 | CLOSED, local scope | `e0c22fb`; 513 local + 46 Chromium; [Resolution][r05]. |
| R06 | IN-PROGRESS, external gates only | Local work complete: 525 local, 261 Chromium; [Resolution][r06]. |

[r05]: ../tickets/w13-r05-accessible-rating-and-summary-recovery.md
[r03]: ../tickets/w13-r03-phase-recovery-and-migration.md
[r06]: ../tickets/w13-r06-integrated-regression-and-readiness.md

R01–R05 retain the same public engine contracts. Listing is pure entry; Priority confirms manual order; Rating accepts
explicit initial intensity/polarity and permits existing-row ordering. New items require returning to Listing.
Uncommitted removal/Undo preserves IDs and fields. Additions invalidate prior joint answers; order-only edits do not.
R03 supports v2 phase/Guide/logical-focus recovery and v1 migration to unconfirmed Listing. Account, attempted and uncertain
recovery stays read-only. R04 reserves shared Back/footer/Close slots. R05 provides contextual localized names, blind-rating
focus management, initial summary read Retry and exactly-once confirmed-rating refresh recovery.

## Verification evidence and provenance

Historical counts are not cumulative coverage totals. Branch counts overlap and must not be added together.

| Revision/scope | Local unit/mounted | Chromium | Static gates |
| --- | --- | --- | --- |
| Original Wave 13 | Historical 787 root | Historical 205 | Historical pass; does not certify W13-R. |
| R02/R04 checkpoint | 498 pass; 5 remote filtered | Selected 40/40 | Root typecheck, lint and dependency checks pass. |
| R03 frozen branch | 510 pass, 49 files; 5 remote filtered | 10/10, both locales | Typecheck, lint, dependency checks pass. |
| R05 frozen branch | 513 pass, 49 files; 5 remote filtered | 46/46, no retries | All static gates pass. |
| R06 assembled source | 525 pass, 49 files; 5 remote filtered | 261/261, 32 files, zero retries | All static gates pass. |

Final full Chromium took 6.6 minutes with two workers; canonical local verification took 108.49 seconds with two workers.
Root `typecheck`, `lint -- --ignore-pattern '.scratch/**'` and all-workspace `depcruise` passed with zero violations.
Web dependency cruise: 812 modules / 1,923 dependencies. No generic full-root `npm test` result is claimed.

R03 and R05 passed independent Standards and Spec review after their findings were repaired. R03's direct-mount focus and
Guide restoration were proved in production Chromium, not only mounted tests. R05's superseded required-refresh regression
first failed, then passed with exactly one rating write. See [combined review evidence][review].

[review]: ../audits/w13-r03-r05-verification-and-review.md

R06's bounded new bilingual journey passed 2/2 before the complete suite. It combines removal/Undo, Rating reload, exact
ID/order/value retention and contextual blind re-rating focus with the original promotion/completion safety assertions.
Its independent Standards and Spec reviews, including bounded rechecks of the final repairs, are clear.

The first complete R06 Chromium run discovered **261 cases in 32 files**, with **250 passed / 11 failed**, two workers and
zero retries, in 7.3 minutes. Ten failures concern stale observations after R04: four select Back instead of Utilities,
two expect scrolling on the dialog shell rather than its inner body, and four expect the old Gate accessibility snapshot.
The eleventh is an English 320px scroll change, 40 to 210, observed on opening Utilities before changing language.
The exact scroll assertion was retained. Focus-stack probes established a real late transition-completion autofocus after
the entering panel already received user keyboard input. The bounded guard preserves that existing focus. The stronger
48px assertion also exposed legacy unlayered utility CSS overriding the intended size with 44px; four logical minimums
now enforce 48px. RTL geometry uses centers for the full-width heading. Contrast uses the visible ancestor background
for transparent controls, with unchanged text 4.5:1 and painted-border 3:1 thresholds.
All 11 originally failed cases subsequently passed in a targeted run. The next complete run passed 260/261, with a Hebrew
reduced-motion keyboard failure. An admitted-focus probe reproduced the failure twice in three runs: the router's
completion callback restored an older topic target after the user had focused a live, enabled descendant. The additional
router guard preserves that existing descendant focus while retaining normal panel-to-heading restoration.
Original keyboard and exact-scroll assertions remain unchanged. The focused journeys passed 15/15 explicit repetitions;
the final full gate passed 261/261, with zero automatic retries. Temporary probes are removed.

A first R06 unit invocation incorrectly inherited browser-only synthetic VITE configuration (462 pass / 63 fail / 5
filtered). The affected suites passed 37/37 unchanged after removing those two variables; the canonical complete rerun passed
525 tests in 49 files, with five remote cases filtered (108.49s, two workers). Preserve the configuration-error log
separately from product verdicts. Unit fixtures require a clean process
environment; synthetic public configuration is required only for production browser fixtures.

Quota suspension invalidated earlier R03/R05 unit runs with an approximately eight-hour clock jump and worker timeouts.
Their unchanged reruns and first failures remain separate evidence. The original audit's two intermittent case names are
unavailable; later failures must not be relabeled as those original cases. See the [R06 verification plan][plan].

[plan]: ../audits/w13-r06-verification-plan.md

### Evidence locations

The following local logs are ignored Git artifacts. Transfer the evidence package or rerun the commands on a new platform;
do not assume a clone contains these files. The checked-in ticket Resolutions preserve commands, counts and limitations.

- [R01 evidence](../audits/w13-r01-verification-and-review.md).
- [R02/R04 evidence](../audits/w13-r02-r04-verification-and-review.md).
- R03: `.scratch/w13-r03/.scratch/`; exact final commands and results are in its Resolution.
- R05: `.scratch/w13-r05/.scratch/r05-renewed-local.log`, `r05-reviewed-browser.log` and reviewed static logs.
- R06: `.scratch/w13-r06/.scratch/r06-evidence/`; `browser-inventory.log`, `full-browser.log`,
  `targeted-browser-local.log`, and scroll reproduction/probe logs. Traces and screenshots are under their run output folders.
- Final R06 logs: `final-browser-verified.log`, `final-local-canonical.log`, `final-typecheck.log`, `final-lint.log`,
  `final-depcruise.log`. These are included with `w13-r06__` prefixes in the portable text-log archive below.
- A sandbox loopback-denied attempt is retained separately; it is infrastructure evidence, not a product assertion failure.

## Open and unresolved requirements

1. All authorized local gates are complete on the final frozen source; no local implementation remains to resume.
2. Remote network authentication, signup, real persistence/promotion and external-service integration are **DEFERRED** by
   explicit user instruction. Do not run generic root `npm test`, request a signup address, or silently lift this restriction.
3. Physical keyboard/device and native screen-reader checks are **PENDING**. Automated focus/geometry evidence does not
   replace them. Browser transport fixtures do not establish hosted backend parity.
4. Verified practical-guide copy/transcript and inherited W13-07/W13-09 exceptions remain **PENDING**.
5. Exact identities of the original audit's two intermittent failures remain an evidence limitation.
6. Remote publication is not established. A new platform must verify commit availability before attempting to resume.

R06 AC-09 explicitly requires withholding closure when required verification is unresolved. Local implementation status
and overall product readiness must be reported separately. Missing external/manual evidence must never be marked passed.

## Seam and therapeutic data safety

Comparison from `6152e16` through final implementation `685e8fc` confirms **zero core engine or adapter modifications**,
and no migrations, seeds or lockfile changes. UI/runtime/test changes remain in `packages/pic-web`; wave records remain in
`docs/waves/wave-13`. No new port, persistence schema or backend authority is introduced.

**Zero therapeutic data deletions were performed.** Tests use isolated local/transport fixtures; no real remote auth test,
remote data mutation, migration or broad storage clearing was executed. Listing removal concerns uncommitted rows and Undo
restores the same ID/fields/position. Blind history, EM sovereignty, owner/generation guards and exact retry effects remain
required assertions. Read-only serialized fields cannot grant write authority.

The deduplication sweep found no newly introduced engine/adapter normalization or port-shaping logic. Those packages are
unchanged. A duplicated UI focus-token matcher is a documented nonblocking maintainability observation, not a seam bypass.

## Incoming agent: new-platform resume protocol

1. Locate the actual Git root. On this machine it is
   `C:/Users/benda/OneDrive/מסמכים/yosseftal/projects/pic_healing/PiC_healing`.
   The parent `pic_healing` workspace is not a Git repository. Verify `git rev-parse --show-toplevel`,
   `git status --porcelain`, `git log -5 --oneline` and `git worktree list` before changing anything.
   Preserve unrelated changes; never reset, clean or delete existing worktrees to obtain a clean checkout.
2. Read `AGENTS.md`, `docs/waves/INDEX.md`, `docs/waves/wave-13/INDEX.md`, `CLAUDE.md`, `CONTEXT.md`, the refinement spec,
   ticket Resolutions and this handoff. The user's implementation authorization persists; remote test deferral also persists.
3. Verify `origin` is the intended repository (`https://github.com/yosseftal/PiC_healing.git`). On a clean matching branch,
   fetch and use fast-forward-only synchronization: `git fetch origin`, then `git pull --ff-only origin main`.
   Check `git cat-file -e '685e8fc2fbdd3bd62731ffc9cd0006eb16bda624^{commit}'` and whether it is an ancestor of HEAD.
   If unavailable, the local commits were not published: transfer the Git bundle from this machine instead of guessing
   that remote main includes the refinement. Verify the bundle before fetching its `main` into a separate local branch.
4. On the original machine, `.scratch/w13-r06` is clean at `328677d`; main has its exact verified web tree at `685e8fc`.
   Use integrated main rather than reopening a historical detached checkout. Do not remove checkouts containing evidence.
   No local implementation is outstanding. The remaining work is the explicitly deferred verification listed above.
5. Verify Node/npm and the lockfile. The working environment is Node **v24.21.0**, npm **11.19.0**, Playwright **1.63.0**.
   In a new clone install from the existing lockfile; do not regenerate it. Install the matching Chromium if absent.
   Never transfer the Windows dependency junctions or real `.env` secrets to another platform.
6. Use the strict local command below. Filename exclusions alone are insufficient because five remote cases are embedded
   in `promote-path.test.ts`. These are filtered, not passed. Execute root static gates and preserve exact exit codes/logs.
7. Run browsers from `packages/pic-web`, with synthetic public config, a locally installed Chromium and intercepted transport.
   Only one runner may own ports 4173/4174. Set a platform-correct `PLAYWRIGHT_BROWSERS_PATH`, or use its installed default.
   Use two workers, zero retries and a fresh output directory. Freeze source/fixtures during complete final gates.
8. Resume only the open requirements listed above, with their required authorization. Fix bounded web issues without
   weakening safety assertions or touching
   engine/adapters. Repeat a complete gate only after changes/failure justify it. Preserve first failures separately.
9. Update every AC's evidence, ticket/index status and this handoff; commit atomic passing work with `[W13-R06]`.
   Verify a clean tracked working tree and report the exact implementation and documentation checkpoint SHAs.
   Do not mark remote/native/practical-copy requirements closed without their own evidence.

### Reproducible local commands

From the repository root, in a fresh test-only PowerShell session (use equivalent shell quoting elsewhere):

```powershell
Remove-Item Env:VITE_SUPABASE_URL, Env:VITE_SUPABASE_ANON_KEY -ErrorAction SilentlyContinue
$w13LocalArgs = @(
  'node_modules/vitest/vitest.mjs', 'run', 'packages/pic-web/src',
  '--exclude', '**/*.remote.test.*', '--exclude', '**/happy-path-e2e.test.tsx',
  '--testNamePattern', '^(?!.*promote path remote integration)', '--maxWorkers=2'
)
node @w13LocalArgs
npm run typecheck
npm run lint -- --ignore-pattern '.scratch/**'
npm run depcruise --workspaces --if-present
```

Exclude isolated `.scratch` checkout copies from main lint, not product source. Do not alter lint rules or disable TLS.
Windows sandbox cache/spawn/loopback limitations previously required the established local execution escalation.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='C:/Users/benda/AppData/Local/ms-playwright'
$env:VITE_SUPABASE_URL='https://fixture.invalid'
$env:VITE_SUPABASE_ANON_KEY='fixture-public-key'
Set-Location packages/pic-web
npm run test:browser -- --project=chromium --workers=2 --retries=0 --output=node_modules/.cache/w13-r-new-run
```

Do not reuse the Windows browser path on another platform. Never substitute real credentials for synthetic fixture config.

## Transition artifacts

- [Portable main Git bundle](../../../../.scratch/w13-r-platform-main.bundle): contains the complete committed main history,
  including this handoff and all ticket Resolutions. Its `main` tip is the final documentation checkpoint.
- [Text-log evidence ZIP](../../../../.scratch/w13-r-transition-evidence.zip): R03/R05/R06 logs, with a README separating
  final verdicts, failed runs, interruption, probes and configuration-error evidence.
- Evidence ZIP SHA-256: `D80E6581D02FED4CB5A81D54601CC149F9758994710FEB7B1C54A19AF175E401`.
- Bundle checksum: `.scratch/w13-r-platform-main.bundle.sha256`; verify it after transfer, then run `git bundle verify`.

These ignored local artifacts must be transferred separately. A normal clone/Git bundle does not contain raw ignored logs.
The text-log ZIP excludes trace ZIPs, screenshots, dependencies, browser binaries and environment files. Original trace and
screenshot folders remain available at the logged local paths; transfer them separately or rerun the corresponding case.

For a new destination, after transferring the bundle:

```sh
git bundle verify /path/to/w13-r-platform-main.bundle
git clone --branch main /path/to/w13-r-platform-main.bundle PiC_healing
cd PiC_healing
git remote set-url origin https://github.com/yosseftal/PiC_healing.git
git merge-base --is-ancestor 685e8fc2fbdd3bd62731ffc9cd0006eb16bda624 HEAD
git status --porcelain
```

For an existing clone, verify it is clean first; fetch the bundle's `main` into a separate transition branch and inspect it.
Do not force-update an existing branch or overwrite unrelated work. A divergent remote fast-forward failure requires
reconciliation, not a reset. The local bundle is supplied because no remote publication was performed.
