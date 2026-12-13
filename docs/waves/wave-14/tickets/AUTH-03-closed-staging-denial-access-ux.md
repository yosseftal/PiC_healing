# AUTH-03: Closed-Staging Denial & Empathetic Access UX

**Ticket ID:** AUTH-03
**Wave:** 14
**Status:** done
**Specification:** [Wave 14 specification](../specs/unified-auth-companion-access-ux.md)

**What to build:** An authenticated but unlisted Companion visitor receives an empathetic Hebrew explanation of staging
access and can sign out or switch accounts directly from the denial screen.

**Blocked by:** AUTH-01 — Shared Identity, Sign-In, and Verification Return; AUTH-02 — Sign-Out Cleanup and Session
Expiry.

**Acceptance criteria**

- [x] The server's `not_allowed` access result displays a dedicated denial state instead of the chat or memory controls.
- [x] Hebrew copy explains active development, access limited to authorized testers, and directly invites the person to
      contact **Sigal** to request tester permission.
- [x] Accessible **התנתקות** and **החלפת חשבון** controls are available on the denial screen.
- [x] Sign-out clears private UI state and preserves `/#companion`; account switching opens shared auth while preserving
      `/#companion`.
- [x] Browser code does not contain or decide the `COMPANION_ALLOWED_EMAILS` allowlist.
- [x] Tests cover allowlist denial, both actions, route continuity, and distinction from signed-out or unconfirmed
  states.

**File scope:** `packages/pic-web/src/companion/CompanionScreen.tsx`, `companion.css`, `client.ts`,
`CompanionScreen.test.tsx`, `app-shell.test.tsx`, and the smallest shared Auth Control/prompt seam needed to open the
existing dialog after account switch.

**Do not touch:** the existing server admission policy, auth lifecycle beyond its public API, persistent memory, or
database.

## Resolution

### Solution Path

- `CompanionScreen` now has separate checking, allowed, denied, transient-error, and signed-out presentations. Only the
  server client's `not_allowed` error selects the denial card. Chat history, composer, and memory controls render only
  after access succeeds; the denial card clears any in-memory private Companion state.
- The Hebrew copy explains that PIC is in active development, access is limited to authorized testers, and asks the
  visitor to contact Sigal for tester permission. Accessible **התנתקות** and **החלפת חשבון** controls appear in the
  denial card itself.
- The sign-out action uses the shared Auth lifecycle. The switch-account action waits for sign-out and requests the
  registered shared Auth dialog; the AppProviders context keeps the current `#companion` route unchanged. Failure
  feedback is localized and remains visible after identity reconciliation.
- Loading and transient/missing-configuration errors have explicit retry states. Signed-out and `checking` identity
  states never call the access endpoint or show the closed-staging denial.
- Evidence: mounted Companion and App shell tests pass (18 tests); unfiltered Vitest passes (63 files, 605 tests);
  `npx tsc --noEmit -p packages/pic-web/tsconfig.json` passes. Browser-source scan found no allowlist values or
  client-side admission decision.

### Architectural Decisions

- A small React Auth Prompt context registers the existing AuthControl dialog opener and exposes a request function to
  the Companion screen. Switch-account therefore reuses the existing auth form and provider actions without DOM events,
  a second auth dialog, route mutation, or changes to Auth lifecycle internals.
- The client only interprets the server's typed `not_allowed` response. Admission policy and `COMPANION_ALLOWED_EMAILS`
  remain server-owned.

### Deviations and Remaining Gate

- The first full parallel suite run had one unrelated 5-second timeout in `player-reset.test.tsx` (603/604 tests).
  The immediate full-suite rerun passed all 605 tests. No product change was made for that flaky test.
- Code review found no spec gaps or documented-standard violations. The Standards review noted possible duplicated
  private-state cleanup in the auth-suspension and denial transitions; the duplication is intentional to keep each
  independent privacy boundary explicit.
