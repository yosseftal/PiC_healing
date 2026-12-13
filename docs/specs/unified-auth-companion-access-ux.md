# RFC: Unified Authentication and Companion Access UX

**Status:** Draft for review
**Scope:** `packages/pic-web` only; no implementation in this RFC.

## Problem Statement

PIC already has Supabase identity lifecycle handling, registration and verification feedback, and a server-enforced
Companion email allowlist. The Main App and `/#companion` do not yet present those capabilities as one continuous
account experience. A person can reach Companion without an integrated sign-in prompt, cannot consistently see or leave
the active identity from both views, and the email confirmation return path is not explicitly tied to the route they
started from. Companion access denial also needs a clear path for an authenticated but unlisted account.

## Solution

Add one shared application shell and Auth Control, driven by the existing Auth lifecycle, for both Main App and
Companion routes. The shell owns callback restoration and identity presentation. Companion remains protected by the
server check backed by `COMPANION_ALLOWED_EMAILS`; the UI translates its result into an understandable closed-staging
state. Sign-out revokes the current browser session and synchronously invalidates all user-bound in-memory work before
rendering the unauthenticated state.

## User Stories

1. As an Event Manager, I want to see my verified email in either view, so that I know which account owns my work.
2. As an Event Manager, I want a clearly named, keyboard-accessible **התנתקות** control in both headers, so that I can
   end access from wherever I am.
3. As a visitor, I want a persistent **התחברות / הרשמה** control in both views, so that I can begin authentication
   without losing my current route.
4. As a visitor, I want the sign-in and registration form to open in a focused, accessible dialog or sheet, so that I
   can enter credentials without a jarring page change.
5. As a registrant, I want a confirmation email that returns me to the same app view, so that verification does not
   strand me on localhost or the wrong screen.
6. As a registrant whose email is not yet confirmed, I want a clear pending-verification message and resend action, so
   that I know how to finish registration.
7. As a returning Event Manager, I want a restored session to be checked before account-dependent content appears, so
   that stale or expired identity is not treated as authenticated.
8. As an Event Manager signing out, I want authenticated requests and delayed callbacks invalidated while sign-out is in
   progress, so that old account work cannot appear under a later identity.
9. As an Event Manager signing out of Companion, I want the active conversation, rendered memory, streaming response,
   composer draft, retry request identifier, and pending UI state cleared, so that private context is not left on
   screen.
10. As an Event Manager signing out of the Main App, I want user-bound React state and inquiry callbacks reset, so that
    no prior account state leaks into the guest or next-account view.
11. As an Event Manager, I want sign-out to leave my server-persisted PIC data and Companion memory intact, so that
    ending a browser session is not confused with deleting my data.
12. As an Event Manager with an unlisted email, I want an empathetic Hebrew closed-staging explanation in Companion, so
    that I understand access is currently limited and my account is not broken.
13. As an unlisted Event Manager, I want direct **התנתקות** and account-switch actions from the denial screen, so that I
    can leave or try another account without navigating away and losing context.
14. As an Event Manager whose session expires while using Companion, I want a safe sign-in prompt and cleared private UI
    state, so that a request is not sent using stale credentials.
15. As an Event Manager, I want the app to retain `/#companion` through sign-out and account switching, so that I return
    to the view I intended to use.
16. As a keyboard or screen-reader user, I want the auth control, form, status, errors, and access-denied state to have
    meaningful labels, focus handling, and live announcements, so that the flow is operable without a pointer.

## Implementation Decisions

- **One application shell:** Move route selection under the shared provider/shell boundary. Keep the same identity
  subscription and `AuthControl` available to both Main App and Companion. Route-specific headers may style or arrange
  the shared control, but must not create separate authentication state.
- **Auth-only actions:** Provide sign-in and registration actions for ordinary account access that do not require a
  pending Guest Finish and do not promote Guest work. Keep the existing `signInAndPromote`/promotion flow for the
  Persistence Gate; a header sign-in must never accidentally promote, replay, or reset an Inquiry Session.
- **Auth Control states:** `checking` shows a noninteractive loading/status treatment; `guest` shows **התחברות /
  הרשמה**; `verified` shows the verified Auth email and **התנתקות**; `reauthenticate`/expired returns to the guest
  prompt with a safe explanation; `signingOut` disables account-dependent controls and blocks writes. Never infer
  authentication from a persisted UI draft or profile greeting.
- **Credential presentation:** Reuse the existing login/registration behaviors, validation, feedback vocabulary, and
  accessible dialog primitives. Opening the form does not change the URL. Preserve the selected route across close,
  successful sign-in, and registration/verification.
- **Sign-out transition:** On activation, enter `signingOut`, disable new writes, advance/invalidate the inquiry
  generation and Auth revision, cancel pending identity-bound work, and call `supabase.auth.signOut()`. On the SDK's
  signed-out result/event, clear user-bound React stores and caches and unmount/reset Companion state as one application
  transition; then show the guest Auth Control. Prevent old asynchronous completions from repopulating the cleared UI.
  If the SDK reports an error, show safe retry feedback and keep the UI in a non-writing, identity-checking state until
  the session is reconciled. Do not delete database rows, server-side conversations, or saved Companion memory.
- **Route continuity:** Treat `/#companion` as the Companion destination independently from identity. Sign-out or
  account switching leaves the current route unchanged. Main App remains at `/`.
- **Email callback contract:** Build `emailRedirectTo` from the current deployed `window.location.origin`; never
  hard-code localhost. Use an explicit same-origin callback URL that carries a non-secret return intent (for example,
  `/?auth_return=companion` or `/?auth_return=main`). The app waits for Supabase's normal URL session detection/exchange
  and verified identity before restoring the requested route to `/#companion` or `/`, then removes callback parameters
  with history replacement. Do not manually copy tokens, trust an arbitrary redirect URL, or append a hash route
  directly to a Supabase token fragment. Register the deployed origins/callback paths in Supabase Auth URL
  configuration. The redirect intent is navigation metadata only and grants no access.
- **Verification state:** Registration with no established session remains `verification-pending`; show the existing
  confirmation and resend affordances. A confirmation link with expired/invalid OTP displays authored recovery feedback
  and a resend option. After successful callback, verify the user through the Auth lifecycle before showing the
  authenticated email or allowing Companion access.
- **Companion admission:** Call the existing server `access` check for a verified account. The server remains
  authoritative for confirmed-email and `COMPANION_ALLOWED_EMAILS` enforcement; do not expose or duplicate the email
  list in the browser. While admission is unresolved, show a loading state. For `not_allowed`, replace the chat with a
  dedicated closed-staging Hebrew state, e.g. “הגישה למלווה סגורה כרגע ומוגבלת לחשבונות שקיבלו הרשאה. אפשר להתנתק או
  להתחבר עם חשבון אחר.” Include sign-out and switch-account actions. A switch-account action signs out, then opens the
  shared auth form while preserving `/#companion`.
- **Session expiry:** Supabase Auth change events and failed identity verification transition the shared shell to
  `checking`/`reauthenticate`, invalidate old callbacks, stop Companion streaming, and clear account-scoped in-memory
  state. Keep the route. Show reauthentication prompt and retain no password or stale access token in application state.
- **Security and copy:** Render only the verified Auth email, safely isolated for LTR text in the Hebrew UI. Never
  display raw provider errors. Companion copy addresses the person as **משתמשת/משתמש**; Event Manager remains internal
  domain language.

## Testing Decisions

- The highest useful seam is an integrated `App` shell journey with a controlled Supabase Auth client and route hash.
  Assert observable states and side effects: route retention, verified email, accessible controls, callback restoration,
  sign-out, denial UX, and absence of stale private UI. Avoid tests coupled to component internals or exact state-store
  implementation.
- Extend existing App shell coverage for the shared header/provider across `/` and `/#companion`; reuse the established
  Auth event fixture patterns from returning-identity and identity-drawer UI tests.
- Exercise sign-out through the public Auth Control and assert `auth.signOut()` is called once, the auth
  revision/generation prevents stale completion, Companion draft/stream/memory presentation is removed, and a later
  identity cannot see the former identity's in-memory state.
- Extend Companion screen tests with the server `not_allowed` response, signed-out and unconfirmed states,
  switch-account, retry/error reconciliation, and access-loading behavior. Keep server allowlist policy assertions at
  the existing Companion handler seam.
- Extend registration tests to verify the same-origin callback target and return intent for both routes, and test
  successful/expired confirmation callback handling using the Supabase client URL detection behavior rather than parsing
  tokens in app code.
- Prior art includes `app-shell.test.tsx`, `identity-drawer.test.tsx`, `returning-identity.test.tsx`,
  `registration.test.ts`, `auth-lifecycle.ts` behavior tests, `CompanionScreen.test.tsx`, and
  `companion/server/handler.test.ts`.
- A useful test must prove externally visible behavior and user-data isolation. Do not assert implementation-only hook
  call counts except for the required sign-out API effect.

## Out of Scope

- Changes to `pic-engine`, adapters, Supabase schema/RLS, migrations, account deletion, or persistent Companion memory
  deletion.
- Changing the closed staging allowlist policy, managing allowlist membership, or exposing the allowlist in frontend
  configuration.
- Social login, password reset redesign, multi-factor authentication, or cross-device session administration.
- Replacing the Companion server's existing authentication and allowlist enforcement.
- Implementation, deployment, or changes to Supabase project URL allowlist settings as part of this RFC.

## Further Notes

### Proposed `packages/pic-web` files

- `src/App.tsx` — place route selection under a common app shell/provider and preserve route intent through callback
  handling.
- `src/app-providers.tsx` — provide identity/auth context to both route branches.
- A new shared Auth Control/form module, with `src/identity-drawer-status.tsx` as a status reference — expose verified
  email and sign-in/sign-out actions in the persistent header.
- `src/composition-root.ts` and `src/session-engine-context.tsx` — expose auth-only sign-in/registration and sign-out
  actions separately from Guest promotion, and coordinate auth revision, inquiry invalidation, and state reset.
- `src/promote-path.ts` / the existing registration action in `src/composition-root.ts` — supply an explicit same-origin
  `emailRedirectTo` and callback return intent.
- `src/auth-feedback.ts` and `src/i18n/core-messages.ts` — provide safe callback, expiry, sign-out, and staging-access
  copy.
- `src/companion/CompanionScreen.tsx` and `src/companion/companion.css` — consume shared identity/access state, clear on
  identity change, and render loading, signed-out, unconfirmed, and closed-staging states.
- `src/companion/CompanionScreen.test.tsx`, `src/app-shell.test.tsx`, registration/Auth lifecycle tests — cover
  integrated journeys and edge cases at the seams above.

### Architecture observations

- `App.tsx` currently returns `CompanionScreen` before mounting `AppProviders`, so the two routes do not share the
  existing `SessionEngineProvider`/Auth lifecycle subscription.
- `CompanionScreen` already asks the server to check access, and the server normalizes email and enforces the
  confirmed-account allowlist. The handler already has denial tests; the missing contract is primarily shared
  presentation and route/session integration.
- Existing registration and verification feedback is attached to the persistence gate. This RFC reuses its behavior and
  feedback rather than creating a second account lifecycle.
- No relevant ADR conflicts were found. Product terms follow `CONTEXT.md` and Companion copy guidance in `AGENTS.md`.
- **Publication:** Repository guidance identifies GitHub Issues and `ready-for-agent` as the tracker path/label. The
  current environment has neither the `gh` executable nor a connected GitHub issue tool, so this review draft is saved
  locally; tracker publication remains pending tooling access.
