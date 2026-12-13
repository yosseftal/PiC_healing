# AUTH-03 implementation brief

## Identity

- **Ticket:** AUTH-03 — Closed-Staging Denial & Empathetic Access UX
- **Wave:** 14
- **Orchestrator escalation channel:** stop and report — do not guess on provider semantics or persisted-data ownership.

## Permissions

| Zone | Paths |
| --- | --- |
| Read-Write | AUTH-03 ticket; Companion screen/client/styles/tests; `app-shell.test.tsx`; minimal Auth prompt seam if needed |
| Read-Only | `CONTEXT.md`, `decisions.md` DEC-017, Wave 14 spec/seam map, `AuthControl.tsx`, `auth-lifecycle.ts`, access tests |
| Off limits | Server allowlist, Auth lifecycle internals, memory, database/schema/RPC, adapters, engines, AUTH-01/02 internals |

## Frozen requirements (verbatim)

> An authenticated user's `not_allowed` access response renders a dedicated, accessible Hebrew denial screen.
>
> Copy explains active development (שלבי פיתוח), access limited to authorized testers (נסייניות מורשות), and contacting
> **Sigal** to request tester permission.
>
> Provide prominent, accessible **התנתקות** (Sign Out) and **החלפת חשבון** (Switch Account) buttons directly on the denial screen.
>
> Switch-account signs out the current session, opens the shared Auth prompt, and retains `/#companion`.
>
> Verify denial, both actions, route continuity, loading, and safe retry states. Browser code must not contain or decide
> the `COMPANION_ALLOWED_EMAILS` allowlist.

## Glossary injection

- Use **Event Manager** in architecture; never display it in Companion-facing UI.
- For Companion-facing UI, use `משתמשת/משתמש` language where referring to the person.
- Preserve DEC-017 sovereignty: sign-out changes local presentation and identity bindings only; no persisted data is deleted.

## Seam map excerpt

| Seam | This ticket owns | Upstream | Downstream | Risk |
| --- | --- | --- | --- | --- |
| Access result | yes | server `not_allowed` | denial UI | Must-fix: separate denial from signed-out and transient failure |
| Shared auth prompt | public API | AuthControl/Auth lifecycle | switch dialog | Must-fix: sign out, open dialog, preserve hash |
| Retry/loading | yes | Companion access call | loading, allow, retry/error | Should-fix: ignore stale results |
| Admission policy | no | server configuration | access response | Out of scope: do not expose or duplicate allowlist logic |

## Execution contract

Use `/implement` and `/tdd`. The user explicitly approved mounted seams in `app-shell.test.tsx` and
`CompanionScreen.test.tsx`. Test visible states and public Auth actions. Preserve route and AUTH-02 cleanup. Do not change
server admission policy or make browser access decisions. Run focused tests, full `vitest run` for `packages/pic-web`,
and `tsc --noEmit`. Do not commit; the orchestrator reviews and creates the `[AUTH-03]` commit after gates pass.

## Acceptance Criteria

- [x] Server `not_allowed` displays a dedicated denial state instead of chat or memory controls.
- [x] Hebrew copy communicates active development, authorized testers only, and contacting Sigal for permission.
- [x] Accessible **התנתקות** and **החלפת חשבון** controls are directly available on the denial screen.
- [x] Sign-out clears private UI state and preserves `/#companion`; switch opens shared Auth on `/#companion`.
- [x] Browser code contains no allowlist values and makes no admission decisions.
- [x] Tests cover denial, both actions, route continuity, loading/retry, and signed-out/checking states.
