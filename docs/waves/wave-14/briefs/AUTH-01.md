# AUTH-01 implementation brief

## Identity

- **Ticket:** AUTH-01 — Shared Identity, Sign-In, and Verification Return
- **Wave:** 14
- **Orchestrator escalation:** stop and report on a contract conflict; do not guess.

## Permissions

**Read-write:** AUTH-01 ticket and `packages/pic-web/src/**` paths listed in that ticket.

**Read-only:** Wave 14 spec and seam map; W12-05, W12-07 and W12-08 tickets; Auth lifecycle, repository, and engine
public contracts.

**Off limits:** `pic-engine`, adapters, database, migrations, seeds, root manifests/lockfiles, and AUTH-02/03 behavior.

## Frozen requirements

> Both `/` and `/#companion` show the shared Auth Control.
>
> Registration passes a same-origin `emailRedirectTo` based on `window.location.origin`, with a non-secret `main` or
> `companion` return intent; it does not hard-code localhost.
>
> The app waits for Supabase callback detection and verified identity before restoring `/` or `/#companion`; it removes
> callback parameters from the visible URL after restoration.

See the AUTH-01 ticket for the complete acceptance criteria. Only AUTH-01 implementation is authorized by the user.

## Glossary and prior contracts

- Auth success and saved work are separate states (W12-05).
- A non-null signup user alone is not verified identity (W12-07).
- Restored Auth identity does not imply a restored authenticated therapeutic focus (W12-08).
- Keep the composition root as the owner of Auth clients/actions; UI observes through React context.

## Seam map excerpt

| Seam | This ticket owns | Upstream | Downstream | Risk |
| --- | --- | --- | --- | --- |
| App route / providers | Yes | Supabase SDK | Both route views | Must-fix: Companion currently bypasses provider |
| Auth-only action | Yes | Existing Auth lifecycle | Shared Auth Control | Must-fix: avoid Guest promotion |
| Registration callback | Yes | Supabase URL detection | Restored requested route | Must-fix: avoid hash collision/localhost |

## Execution contract

- Implement as vertical red/green slices at the mounted App seam.
- Run targeted Auth/App tests and typecheck during development.
- Run the user-requested complete `vitest run` for `packages/pic-web` and `tsc --noEmit` before completion.
- Run the required independent review, record any failures/retries honestly, and keep all code/tests in
  `packages/pic-web`.
- Complete per-AC Resolution and commit with `[AUTH-01]`; push only after the requested gates pass.
