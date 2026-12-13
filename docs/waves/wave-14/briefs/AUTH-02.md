# AUTH-02 implementation brief

## Identity

- **Ticket:** AUTH-02 — Sign-Out Cleanup and Session Expiry
- **Wave:** 14
- **Orchestrator escalation channel:** stop and report — do not guess on provider semantics or persisted-data ownership.

## Permissions

| Zone | Paths |
| --- | --- |
| Read-Write | `docs/waves/wave-14/tickets/AUTH-02-sign-out-cleanup-session-expiry.md`; `packages/pic-web/src/composition-root.ts`, `auth-lifecycle.ts`, `inquiry-lifecycle.ts`, `session-engine-context.tsx`, `App.tsx`, `AuthControl.tsx`, `companion/CompanionScreen.tsx`, `companion/client.ts`; `packages/pic-web/src/app-shell.test.tsx`, `returning-identity.test.ts`, `auth-control.test.tsx`, and Companion tests including `client.test.ts` |
| Read-Only | `CONTEXT.md`, `decisions.md` DEC-017, `docs/waves/wave-14/specs/unified-auth-companion-access-ux.md`, `docs/waves/wave-14/audits/auth-ux-seam-map.md`, and existing local Companion/Auth client tests |
| Off limits | `packages/pic-engine`, all adapters, database, migrations, SQL/RPC, saved Companion memory/server conversation data, AUTH-03 denial copy, and test files being converted by the orchestrator to deterministic offline fixtures |

## Frozen requirements (verbatim)

> **Atomic In-Memory Cleanup:** On `supabase.auth.signOut()`, synchronously reset local Companion state (active chat
> messages, composer drafts, streaming response, and rendered memory context) without deleting server-persisted database
> rows.
>
> **Session Expiry & Re-auth:** Handle token invalidation and expired sessions across `/` and `/#companion` by cleanly
> redirecting to the unauthenticated Auth Control state while preserving route intent.
>
> Ensure pending async callbacks or streaming responses from a previous account cannot populate after sign-out or account
> switch.

Follow every Acceptance Criterion in the AUTH-02 ticket. Auth sign-out failure must retain the non-writing identity
reconciliation state; do not assume the server session ended when `signOut()` reports an error.

## Glossary injection

- Use the repo term **Event Manager** in architecture; do not show it in Companion-facing UI.
- Preserve DEC-017 sovereignty: guest work is local and temporary; authenticated persisted rows remain owned by their
  verified user. Sign-out clears local view state and auth bindings, never server data.
- Preserve W12-08's verified identity and expiry boundary. Do not treat `SessionEngine` mode as authentication.

## Seam map excerpt

| Seam | This ticket owns | Upstream | Downstream | Risk |
| --- | --- | --- | --- | --- |
| Auth lifecycle revision | yes | Supabase Auth events / sign-out | guarded repository calls and React auth state | Must-fix: invalidate before asynchronous sign-out returns |
| Companion local state | yes | auth identity owner/status | Companion conversation, composer, stream, memory render | Must-fix: late callbacks must not repopulate old identity state |
| Main App route flow | yes | Auth lifecycle | `/` or `/#companion` Auth Control | Must-fix: retain route while suspending old identity |
| Persisted content | no | RepositoryPort/adapters | PIC tables and Companion backend | Out of scope: no server delete or schema edits |
| Offline Vitest suite | no | orchestrator-owned fixture conversion | Full gate | Do not edit the isolated offline-fixture test files |

## Execution contract

Use `/implement` and `/tdd`. Test through mounted App/Auth and Companion client seams, not private component setters or
adapter internals. Cover event ordering, failed sign-out, same-owner refresh, and different-owner invalidation. Leave
the orchestrator-owned offline-fixture tests untouched. Run targeted tests and package typecheck. Do not commit or push;
the orchestrator integrates the atomic ticket commit after review.

## Acceptance Criteria

- [ ] Sign-out invalidates the current identity generation synchronously before awaiting Supabase.
- [ ] Main App and Companion state clear on sign-out, expiry/rejection, and account change; late work cannot repopulate.
- [ ] Companion messages, composer/retry drafts, stream, memory render, active conversation, and busy flags clear.
- [ ] Server-persisted PIC content, conversations, and saved Companion memory are not deleted.
- [ ] Expired/rejected identity stops writes and shows reauthentication on the same route.
- [ ] Failed sign-out shows safe recovery and leaves identity reconciliation non-writing.
- [ ] Mounted tests prove continuity, immediate cleanup, stale-callback rejection, and account-switch isolation.
