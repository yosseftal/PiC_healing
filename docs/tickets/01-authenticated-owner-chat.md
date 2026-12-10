# 01: Authenticated Companion chat with owner isolation

**What to build:** An allowed Event Manager can open the Companion, send a Hebrew message, receive a response, and return to their own persisted conversation. The PIC app remains the Safe Container, while the endpoint owns the provider call and the caller's JWT scopes every conversation data operation.

**Blocked by:** None (can start immediately).

**Status:** in-progress — local implementation is in place; live staging verification remains.

- [x] `/#companion` requires a confirmed signed-in account and a server-verified `COMPANION_ALLOWED_EMAILS` allowlist; empty allowlist and unset `COMPANION_OPEN_TO_ALL` deny access.
- [x] A staging migration creates owner-scoped `companion_conversations` and `companion_messages` with RLS; an Event Manager cannot read, write, or attach messages to another Event Manager's conversation.
- [x] The Hebrew RTL screen can start, list, reopen, and send a conversation through the Vercel endpoint using the existing shared browser Auth client.
- [x] The server uses the caller JWT for all conversation reads and writes; the service-role key is absent from all conversation paths and browser bundles.
- [x] The provider-neutral model seam is injectable; automated tests use a mock provider and do not call Anthropic.
- [x] A client/server dependency-cruiser rule fails if any browser import reaches server-only code, including transitive imports.
- [x] Logs contain error categories only and omit conversation text, tokens, authorization headers, and session payloads.
- [x] User-facing copy uses Event Manager terminology and does not imply that the Companion owns PIC identity or records.
- [x] Reopened conversation context is bounded to the 50 most recent messages per the current pilot contract; older messages are not sent implicitly to the model.

## Verification

- [ ] Run the full web strict typecheck with `--strict --noUncheckedIndexedAccess` (current attempt reports pre-existing errors outside the Companion; server/API strict check passes).
- [ ] Run `npm run ci` with no live Anthropic or Supabase service-role secrets configured (`sh scripts/ci.sh` is unavailable in this Windows environment. Manual checks: workspace typecheck passed; focused Companion tests 6/6, contract tests 31/31, package build, targeted lint, and dependency-cruiser passed. Full `npm test` had 72 passing files and 6 failures in unrelated integration/remote flows or timeouts; one test was skipped. Root lint fails while `.scratch` contains multiple worktrees/TSConfig roots, and the line-length check could not start because Python is unavailable in this environment).
- [ ] With two local authenticated Event Managers, demonstrate cross-owner select/insert/update/delete denial for conversations and messages.
- [x] Inspect the production browser build dependency graph and confirm no server module or secret is included (production build, dependency-cruiser, and asset scan passed).
- [ ] Demonstrate a signed-out, unconfirmed, and non-allowlisted request is rejected and an allowlisted request receives a response (allowlist branches are covered with a mocked endpoint; run auth-state checks against staging).
- [ ] Populate a conversation with more than 50 messages and verify deterministic chronological persistence while model context receives no more than the 50-message window.
