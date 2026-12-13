# AUTH-02: Sign-Out Cleanup and Session Expiry

**Ticket ID:** AUTH-02
**Wave:** 14
**Status:** done
**Specification:** [Wave 14 specification](../specs/unified-auth-companion-access-ux.md)

**What to build:** Signing out or losing a session immediately blocks account-bound work and clears the previous
identity's
in-memory state, while preserving the current route and server-persisted data.

**Blocked by:** AUTH-01 — Shared Identity, Sign-In, and Verification Return.

**Acceptance criteria**

- [x] Sign-out invalidates the current identity generation synchronously, before awaiting `supabase.auth.signOut()`, so
  pending writes, reads, stream deltas, and callbacks cannot continue under the detached identity.
- [x] Main App and Companion private in-memory state clear on sign-out, expired/rejected identity, and account change;
  late work from the prior identity cannot repopulate the UI.
- [x] Any owner-bound therapeutic pending intent or recoverable draft remains bound to its original owner and can be
  resumed by that same verified owner; sign-out does not invoke the inquiry reset or expose the work to another owner.
- [x] Companion stream, composer and retry drafts, rendered memory context, active conversation, and busy state clear.
- [x] Sign-out does not delete persisted PIC content, server-side conversations, or saved Companion memory.
- [x] Expired/rejected identity stops account-bound actions and presents reauthentication while retaining the current
  route.
- [x] Failure to sign out presents safe recovery and holds the UI in a non-writing, identity-reconciliation state.
- [x] Mounted tests prove route continuity, immediate local cleanup, late-callback rejection, and absence of old-identity
  state after sign-out and account change.

**File scope:** `packages/pic-web/src/composition-root.ts`, `auth-lifecycle.ts`, `inquiry-lifecycle.ts`,
`session-engine-context.tsx`, `App.tsx`, `AuthControl.tsx`, `companion/CompanionScreen.tsx`, `app-shell.test.tsx`,
`returning-identity.test.ts`, `auth-control.test.tsx`, `companion/client.ts`, `companion/client.test.ts`, and Companion tests.

**Do not touch:** engine, adapters, database, migrations, persisted account data, or AUTH-03 denial copy.

## Resolution

### Solution Path

- `authLifecycle.suspend()` now advances the identity revision synchronously before `supabase.auth.signOut()` is
  awaited. Failure keeps the app in reauthentication/reconciliation state and does not restore the detached view.
- A separate scope generation retains Companion state during same-owner token refresh and advances on sign-out,
  expiry/rejection, and account change. Companion layout cleanup clears its messages, conversation, composer/retry
  drafts, stream, busy state, and rendered memory; stale callbacks are guarded and requests are aborted.
- Auth-bound Companion actions require a verified current identity. Client REST/SSE calls accept abort signals, and
  stream deltas stop dispatching after cancellation. No database delete or inquiry reset was added.
- W12-08 owner-bound pending intent/recoverable drafts remain attached to their original owner; the identity lifecycle
  prevents another account from inheriting that work.
- Evidence: targeted Auth Control, Companion, and client tests pass (16 tests); auth lifecycle/app shell/identity
  drawer tests pass (36 tests). Full unfiltered Vitest passes (63 files, 596 tests); package TypeScript check passes.

### Architectural Decisions

- The lifecycle distinguishes `sessionOwner` from the retained therapeutic-work `owner` so a rejected account switch
  cannot inherit pending work.
- The stable presentation scope generation changes only when identity-bound UI must be discarded; token refresh under
  the same verified owner keeps that scope stable.

### Deviations and Remaining Gate

- AUTH-02 is complete. AUTH-03 remains blocked and was not implemented.
