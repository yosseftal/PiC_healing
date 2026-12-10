# 05: Streamed replies with lossless retry

**What to build:** An Event Manager sees Companion replies as they arrive and can recover cleanly from interrupted requests without losing their draft or creating duplicate exchanges.

**Blocked by:** 01: Authenticated Companion chat with owner isolation.

**Status:** implemented locally; staging database migration still needs to be applied

- [x] The endpoint streams provider output to the Hebrew RTL chat and the UI renders incremental text safely.
- [x] A send has a stable idempotency identity; retry after a completed exchange replays it without creating duplicate user/assistant rows.
- [x] The original submitted text remains recoverable in the composer after a dropped stream, including when some reply tokens already streamed.
- [x] The hidden Atomic Focus reminder is reconstructed and injected only into the transient in-memory model payload on every retry; it is never included in stream events, the UI draft/state, logs, or persisted user content.
- [x] Retry payload construction starts from the unchanged persisted/user draft and appends the reminder exactly once per dispatch, preventing reminder duplication across retries.
- [x] Partial streamed output is visibly provisional and is not presented as a completed/persisted response.
- [x] A completed exchange is persisted atomically by a database RPC under the Event Manager's own JWT/RLS identity before the UI marks it complete.
- [x] Stream cancellation, provider interruption, malformed provider output, and database failure return a category-only error without logging or echoing private content.
- [x] Automated tests cover successful incremental streaming, cancellation after partial output, idempotent replay, atomic persistence failure, draft recovery, and secret-free errors.

## Verification

- [x] Demonstrate incremental provider output and provisional UI rendering using deterministic mocks.
- [x] Cancel after a partial token, replay with the same request identity, and verify completed requests create only one exchange.
- [x] Force provider and database failures and verify no partial exchange is persisted and no private text appears in stream errors or operational logs.
- [x] Capture mock-provider inputs during network retry; each dispatch receives the transient reminder once, while persisted rows contain only the original Event Manager text.
- [x] Run `npm run typecheck`, `vitest run src/companion`, and `npm run depcruise`.
- [ ] Re-run the full package with `tsc --strict --noUncheckedIndexedAccess` after unrelated existing type errors are resolved; the current full-package run reports errors in engine, localization, and existing tests, with none in Companion files.
- [ ] Run `npm run ci` before opening staging access.

Implementation adds an atomic, idempotent exchange RPC migration. It has not been applied to staging yet; staging sends will require that migration before this route can persist exchanges.
