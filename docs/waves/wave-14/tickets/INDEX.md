# Wave 14 tickets — Unified identity and Companion access

[Wave index](../INDEX.md) · [Specification](../specs/unified-auth-companion-access-ux.md) ·
[Seam map](../audits/auth-ux-seam-map.md)

## Dependency graph and authorization

```mermaid
flowchart LR
  A1[AUTH-01 Shared identity, sign-in and verification return] --> A2[AUTH-02 Sign-out cleanup and session expiry]
  A1 --> A3[AUTH-03 Closed-staging denial and access UX]
  A2 --> A3
```

- **AUTH-01:** done; implementation and unfiltered suite gate are complete.
- **AUTH-02:** done; implementation and package gates are complete, pending ticket-scoped commits.
- **AUTH-03:** blocked by AUTH-01 and AUTH-02; no implementation authorization in the current task.

### Tickets

- [AUTH-01 — Shared Identity, Sign-In, and Verification Return](AUTH-01-shared-identity-sign-in-verification-return.md)
  **Blocked by:** None. **Blocking:** AUTH-02 and AUTH-03.
- [AUTH-02 — Sign-Out Cleanup and Session Expiry](AUTH-02-sign-out-cleanup-session-expiry.md)
  **Blocked by:** AUTH-01. **Blocking:** AUTH-03.
- [AUTH-03 — Closed-Staging Denial & Empathetic Access UX](AUTH-03-closed-staging-denial-access-ux.md)
  **Blocked by:** AUTH-01 and AUTH-02. **Blocking:** None.

AUTH-02 is the only ticket authorized for implementation in this run. Do not start AUTH-03 without a later
instruction.
