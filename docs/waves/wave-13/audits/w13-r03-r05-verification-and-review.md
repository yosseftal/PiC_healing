# R03/R05 verification and independent review

Date: 2026-10-30. Baseline: 7a653ec; implementation uses isolated R03/R05 checkouts from e1df4b8.
This record preserves review evidence before integration. Final commands and counts belong to ticket Resolutions.

## R03

Version 2 retains phase, confirmed membership, Guide return and logical focus in the existing web storage key.
Version 1 migrates unsubmitted Guest fields to unconfirmed Listing. Account/attempted/revision recovery stays read-only.
No engine, adapter, schema, seed or dependency changes are involved.

Independent Spec review found two P2 defects: initial focus was not restored on direct mount, and an open Guide was lost.
Both were reproduced and repaired. The final bounded Spec re-review closed both findings without another concrete issue.
The Standards review and final bounded guard recheck found no documented-standard violations.
A duplicated focus-token matcher remains a nonblocking maintainability observation.

Production Chromium passed 10/10 with zero retries: phase focus, Guide reload/return and restricted recovery in both locales.
Earlier failed runs are retained; mounted success alone was not accepted as proof of production focus recovery.

## R05

Contextual localized names preserve stable navigation tokens. Blind re-rating restores focus and retains dialog,
owner/generation and inactive-panel guards. Initial summary Retry performs reads only; confirmed-save refresh stays distinct.

Independent Spec review found a P2 supersession race in required post-save reads. A mounted deferred-read/remount test
reproduced it. Required superseded reads now reject; ordinary stale reads remain discarded. Recovery retains the confirmed
rating and retries the read with exactly one rating mutation. Bounded re-review closed the finding.
Independent Standards review reported zero findings; selector migrations retain ID/value/order/focus/write assertions.

## Execution provenance and limits

Quota suspension interrupted long-running unit workers. Logs with an approximately eight-hour clock jump and startup
timeouts are invalid execution evidence, not passing runs. Unchanged serial affected-file reruns are recorded separately.
R03's affected five-file diagnostic rerun passed 70/70; it does not replace the required complete final selection.

R05's first frozen browser run passed 41/46. Two initial-read fixtures failed nondeterministically because startup consumed
their failure injection; two legacy dialog assertions expected scrolling on the former shell; one keyboard Back action
did not wait for admission. Fixture failure timing, the inner scroll-body assertion and the enabled wait were corrected
without dropping domain assertions. Final rerun evidence is recorded separately in R05 Resolution.

Remote authentication, signup, persistence/promotion parity, physical/native assistive checks and practical-copy approval
remain unresolved. No generic root npm test or real remote fixture mutation is authorized in the current local-only pass.
R06 must report the assembled local result and withhold overall readiness while required external/manual gates remain open.
