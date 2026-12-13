# AUTH-02: Sign-Out Cleanup and Session Expiry

**Ticket ID:** AUTH-02
**Wave:** 14
**Status:** ready
**Specification:** [Wave 14 specification](../specs/unified-auth-companion-access-ux.md)

**What to build:** Signing out or losing a session immediately blocks account-bound work and clears the previous
identity's
in-memory state, while preserving the current route and server-persisted data.

**Blocked by:** AUTH-01 — Shared Identity, Sign-In, and Verification Return.

**Acceptance criteria**

- [ ] Sign-out calls `supabase.auth.signOut()` and invalidates pending identity-bound writes and callbacks.
- [ ] Main App and Companion private in-memory state clear; stale async responses cannot repopulate it.
- [ ] Companion stream, composer draft, retry identifier, rendered memory and active conversation clear.
- [ ] Persisted PIC content, server-side conversations, and saved Companion memory are not deleted.
- [ ] Expired/rejected identity stops account-bound actions and presents reauthentication while retaining the current
  route.
- [ ] Failure to sign out presents safe recovery and holds the UI in a non-writing, identity-reconciliation state.
- [ ] Mounted tests prove route continuity and absence of old-identity state after sign-out and account change.

**File scope:** `packages/pic-web/src/composition-root.ts`, `auth-lifecycle.ts`, `inquiry-lifecycle.ts`,
`session-engine-context.tsx`, `companion/CompanionScreen.tsx`, `app-shell.test.tsx`, `returning-identity.test.ts`,
and Companion tests.

**Do not touch:** engine, adapters, database, migrations, persisted account data, or AUTH-03 denial copy.

## Resolution

Not started. AUTH-01 is the only ticket authorized in the current task.
