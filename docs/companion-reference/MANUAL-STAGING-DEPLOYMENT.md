# PIC Companion — Manual Staging Deployment Guide

Use this guide to deploy a **closed** staging candidate. This workspace has local test evidence, but staging RLS, Storage,
Vercel settings, safety approval, and concurrent database behavior still require live verification. Keep
`COMPANION_ALLOWED_EMAILS` empty until Ticket 08's gates are recorded as passed and the final safety prompt has a named
approval. Keep `COMPANION_OPEN_TO_ALL` unset.

## 1. Git commit and push

From the repository root (`PiC_healing`), review the current workspace before staging:

```powershell
git status --short
git diff --check
```

Stage the Companion changes explicitly; review every path in the staged diff before committing:

```powershell
git add AGENTS.md CONTEXT.md .gitignore
git add packages/pic-web/src/companion packages/pic-web/api/companion.ts
git add packages/pic-web/vercel.json packages/pic-web/.dependency-cruiser.cjs
git add packages/pic-web/src/App.tsx packages/pic-web/src/composition-root.ts
git add packages/pic-web/build/production-boundary.ts
git add docs/companion-reference docs/specs/pic-companion-integration-staging-readiness.md
git add docs/tickets docs/SIGAL_AGENT_HANDOVER.md
git add scripts/import-tester-memory.ts supabase/migrations/*companion*.sql
git add supabase/migrations/20261209110000_companion_memory_strict_timestamp_merge.sql
git add supabase/migrations/20261210100000_companion_atomic_generation_limit.sql
git diff --cached --check
git diff --cached --stat
git diff --cached
```

Confirm the staged diff contains no secrets, `.env` files, tester exports, `node_modules`, `dist`, or unrelated work.
Then commit and push the staging branch:

```powershell
git commit -m "[Companion] Fix audit gaps for staging"
git push -u origin HEAD
```

The approved static reference snapshot `docs/companion-reference/knowledge.json` is intentionally trackable. Runtime code
does not import it; live knowledge remains private in Supabase Storage.

## 2. Apply Supabase SQL migrations

In the Supabase Dashboard, select the **staging project** and open **SQL Editor**. Copy and execute each complete file
below, one at a time and in this order. Wait for a successful result before running the next file:

1. `supabase/migrations/20261117190000_companion_conversations.sql`
2. `supabase/migrations/20261117191000_companion_knowledge_bucket.sql`
3. `supabase/migrations/20261117192000_companion_memory.sql`
4. `supabase/migrations/20261117193000_companion_stream_idempotency.sql`
5. `supabase/migrations/20261209110000_companion_memory_strict_timestamp_merge.sql`
6. `supabase/migrations/20261210100000_companion_atomic_generation_limit.sql`

The last migration installs the atomic owner-scoped rolling generation-attempt gate. After applying the SQL, inspect the
new `companion_generation_attempts` table and `companion_claim_generation_attempt` function, then run concurrent
same-owner requests against staging and verify the configured limit cannot be exceeded. Also verify two separate users
cannot see or change each other's conversations, messages, memory, exchange rows, or generation attempts.

Dashboard SQL Editor execution does not necessarily update the Supabase CLI migration ledger. Record the six applied
versions in the deployment record. If the project later returns to CLI migrations, reconcile its migration history using
the approved Supabase migration workflow rather than blindly reapplying through a second path.

## 3. Upload the private knowledge bundle

1. In Supabase Dashboard → **Storage**, confirm the `companion-knowledge` bucket exists and is **private**.
2. Upload `docs/companion-reference/knowledge.json` to the bucket root with the object name `knowledge.json`.
3. Verify the local bundle version is `2026-12-07b` before upload. Do not add public object policies or create a public URL.
4. Attempt an unauthenticated/public object download and confirm it is denied (403/404).
5. Confirm an authenticated Companion request can retrieve and parse the bundle through the server's service-role-only
   loader. After replacing the object later, verify the new version is observed after the 10-minute cache expires without
   an application redeploy.

## 4. Configure Vercel

Set the Vercel project **Root Directory** to `packages/pic-web` so the package's `vercel.json`, `api/companion.ts`, and
Vite build are used. Select the staging/Preview environment and add these values:

| Variable | Required | Value and handling |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Provider secret; server environment only. |
| `SUPABASE_URL` | Yes | Staging Supabase project URL. Server environment. |
| `SUPABASE_ANON_KEY` | Yes | Staging Supabase anon/publishable key for caller-JWT REST operations. Server environment. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Staging service-role secret, used by the server only to read private knowledge Storage. |
| `COMPANION_ALLOWED_EMAILS` | Yes | Empty while closed. Only after approval, set a comma-separated list of confirmed pilot addresses. |
| `VITE_SUPABASE_URL` | For app build | Staging Supabase URL embedded in the browser application. |
| `VITE_SUPABASE_ANON_KEY` | For app build | Staging anon/publishable key embedded in the browser application; this is public, never use a service key. |
| `COMPANION_DAILY_MESSAGE_LIMIT` | Optional | Per-user rolling 24-hour provider-attempt limit; defaults to `150`. |
| `COMPANION_MODEL` | Optional | Provider model override; omit to use the code default. |
| `COMPANION_KNOWLEDGE_BUCKET` | Optional | Defaults to `companion-knowledge`. |
| `COMPANION_KNOWLEDGE_OBJECT` | Optional | Defaults to `knowledge.json`. |

Do not set `COMPANION_OPEN_TO_ALL=true`. Do not add provider or service-role secrets under any `VITE_` variable. Redeploy
the staging Preview after saving environment variables.

## 5. Live staging smoke tests

Run these against the deployed Preview URL; use two dedicated test accounts and no real personal memory:

1. With the allowlist empty, open `/#companion` and verify the chat API denies access. A signed-out request should return
   401; a signed-in but non-allowlisted user should return 403.
2. After all Ticket 08 gates and the safety review are approved, allowlist only the named test account. Verify that
   account can open the route and a second confirmed account still receives 403.
3. Send a harmless test message. Verify SSE deltas arrive, the completed user/assistant pair is saved once, and a page
   refresh reloads that account's conversation. Confirm a forced provider/network failure preserves the draft and retry
   does not duplicate the exchange.
4. Verify an exact/alias treatment request returns approved source material; an unknown name does not invent a protocol.
   Check all eleven approved image tokens render and an unknown or URL/path token remains inert text.
5. Open the memory panel and verify an entry can be viewed, corrected, deleted, and erased. Use the second account to
   verify it cannot read or mutate the first account's data.
6. In Supabase, verify public knowledge download is denied, while the server successfully loads the bundle. Check the
   browser build/network for absence of `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and private knowledge JSON.
7. Verify the generation cap with concurrent same-owner calls. Confirm logs contain error categories only, not message
   text, tokens, JWTs, or session data.
8. Record migration versions, knowledge version, Vercel Preview URL, allowlisted test account, test results, safety
   approver, and any failures without recording private content. Keep the allowlist empty again after the smoke test if
   the pilot is not actively open.

Do not open closed staging to testers until all ten Ticket 08 checks, strict typechecking, full CI, two-user RLS, private
Storage behavior, concurrency behavior, and the named safety-prompt approval are complete.
