# Wave 14 specification: Unified Auth and Companion Access UX

**Status:** Approved for implementation; AUTH-01 and AUTH-02 are authorized.
**Scope:** `packages/pic-web` only. AUTH-03 remains blocked and is outside the current implementation authorization.

The source specification is [unified-auth-companion-access-ux.md](../../../specs/unified-auth-companion-access-ux.md).
The approved implementation queue is [the Wave 14 ticket index](../tickets/INDEX.md).

## Frozen AUTH-01 contract

- Provide a shared Auth Control inside the existing header on `/` and `/#companion`, without covering view content.
- Show the verified user's email and accessible **התנתקות** while authenticated. Show accessible
  **התחברות / הרשמה** while signed out.
- Use an accessible sign-in/registration dialog that does not change the current route when opened.
- Keep ordinary account sign-in/registration distinct from Guest Finish promotion.
- Set registration `emailRedirectTo` from `window.location.origin` with a non-secret route return intent.
- Restore `/` or `/#companion` only after Supabase establishes a verified identity, then remove callback parameters.
- Preserve existing registration/verification feedback for unconfirmed email and expired confirmation links.
- Preserve Companion in-memory state through same-owner token refresh; clear it when the Auth identity signs out.

## Frozen AUTH-02 contract

- Start Auth invalidation synchronously when sign-out begins. Clear local React/Auth-bound state and advance the identity
  generation before awaiting Supabase sign-out.
- A sign-out failure remains in a safe, non-writing identity reconciliation state; it does not restore the detached
  account's view state.
- Session expiry or rejected Auth must suspend account-bound actions, present reauthentication on the same `/` or
  `/#companion` route, and reject callbacks from the old identity.
- Sign-out and account change clear Companion messages, conversation selection, composer/retry drafts, in-flight stream,
  busy flags, and rendered memory context. Server-persisted PIC content, conversations and saved Companion memory remain.
- Sign-out and expiry do not reset the therapeutic inquiry or discard W12-08 owner-bound pending intent/recoverable
  drafts. The original verified owner may resume them; a different owner cannot inherit or reveal them.
- Same-owner token refresh retains its in-memory state; a different owner or a suspended/revoked session does not.

## Prior decisions and boundaries

- W12-05 owns login at the Persistence Gate and Guest promotion; ordinary Auth Control login must not invoke promotion.
- W12-07 owns registration and verification while retaining pending Guest work; reuse its Supabase and feedback
  contracts
  without changing its promotion behavior.
- W12-08 owns restored identity and expiry; preserve its verified identity boundary.
- All runtime, UI, and test changes stay inside `packages/pic-web`. Wave 14 documentation is the planning exception.
- Use the existing composition root and React context boundary. Do not add Auth state to `pic-engine` or adapters.
