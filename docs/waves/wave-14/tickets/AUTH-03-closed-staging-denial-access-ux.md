# AUTH-03: Closed-Staging Denial & Empathetic Access UX

**Ticket ID:** AUTH-03
**Wave:** 14
**Status:** blocked
**Specification:** [Wave 14 specification](../specs/unified-auth-companion-access-ux.md)

**What to build:** An authenticated but unlisted Companion visitor receives an empathetic Hebrew explanation of staging
access and can sign out or switch accounts directly from the denial screen.

**Blocked by:** AUTH-01 — Shared Identity, Sign-In, and Verification Return; AUTH-02 — Sign-Out Cleanup and Session
Expiry.

**Acceptance criteria**

- [ ] The server's `not_allowed` access result displays a dedicated denial state instead of the chat or memory controls.
- [ ] Hebrew copy explains active development, access limited to authorized testers, and directly invites the person to
      contact **Sigal** to request tester permission.
- [ ] Accessible **התנתקות** and **החלפת חשבון** controls are available on the denial screen.
- [ ] Sign-out clears private UI state and preserves `/#companion`; account switching opens shared auth while preserving
      `/#companion`.
- [ ] Browser code does not contain or decide the `COMPANION_ALLOWED_EMAILS` allowlist.
- [ ] Tests cover allowlist denial, both actions, route continuity, and distinction from signed-out or unconfirmed
  states.

**File scope:** `packages/pic-web/src/companion/CompanionScreen.tsx`, `companion.css`, `client.ts`,
`CompanionScreen.test.tsx`.

**Do not touch:** the existing server admission policy, auth lifecycle beyond its public API, persistent memory, or
database.

## Resolution

Not started. AUTH-01 and AUTH-02 are prerequisites; no implementation authorization is included in the current task.
