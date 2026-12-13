# AUTH-01: Shared Identity, Sign-In, and Verification Return

**Ticket ID:** AUTH-01
**Wave:** 14
**Status:** in-progress (implementation complete; full-suite gate pending)
**Specification:** [Wave 14 specification](../specs/unified-auth-companion-access-ux.md)

**What to build:** A visitor can authenticate from either Main App or Companion using one shared Auth Control. The
verified
identity and sign-out action are visible in both views, and email verification returns to the route where registration
began.

**Blocked by:** None (can start immediately).

**Blocking:** AUTH-02 and AUTH-03.

## Acceptance criteria

- [ ] Both `/` and `/#companion` show the shared Auth Control inside the view's existing header, without covering content.
- [ ] While signed out, the control exposes an accessible **התחברות / הרשמה** trigger.
- [ ] While identity is verified, the control displays the verified Auth email and an accessible **התנתקות** action.
- [ ] The auth dialog provides working email/password sign-in and Name/Email/Password registration with localized,
      accessible validation and provider-safe feedback.
- [ ] Ordinary sign-in and registration do not require a pending Guest Finish and do not promote or reset Guest work.
- [ ] Opening or closing the auth dialog preserves the current route and restores focus to its trigger.
- [ ] Registration passes a same-origin `emailRedirectTo` based on `window.location.origin`, with a non-secret
      `main` or `companion` return intent; it does not hard-code localhost.
- [ ] The app waits for Supabase callback detection and verified identity before restoring `/` or `/#companion`; it
      removes callback parameters from the visible URL after restoration.
- [ ] Unconfirmed registration keeps the existing verification-pending/resend experience. Expired confirmation returns
      localized recovery feedback without displaying raw provider messages.
- [ ] The same identity and Auth Control remain active when navigation changes between the Main App and Companion
  routes.
- [ ] Same-owner token refresh retains Companion in-memory state while Auth is reverified.
- [ ] Mounted App/Auth tests cover both routes, sign-in/register, callback restoration, delayed verification, pending
      verification, and expired confirmation; package typecheck passes.

## Scope and boundaries

### Owned paths

- `packages/pic-web/src/App.tsx`
- `packages/pic-web/src/app-providers.tsx`
- `packages/pic-web/src/AuthControl.tsx`, `auth-control.css`, `auth-callback.ts`, and `auth-control-slot.tsx`
- `packages/pic-web/src/therapeutic-frame/TherapeuticFrame.tsx` and `therapeutic-frame.css`
- `packages/pic-web/src/companion/CompanionScreen.tsx` for the shared control in its header
- `packages/pic-web/src/session-engine-context.tsx`
- `packages/pic-web/src/composition-root.ts`
- `packages/pic-web/src/promote-path.ts` only for reusable Auth primitives; preserve Guest promotion semantics.
- `packages/pic-web/src/auth-feedback.ts`
- `packages/pic-web/src/i18n/core-messages.ts`
- `packages/pic-web/src/app-shell.test.tsx`, `identity-drawer.test.tsx`, `companion/CompanionScreen.test.tsx`, and
  registration/Auth Control tests.

### Do not touch

- `packages/pic-engine`, adapters, their tests, SQL, migrations, RLS, RPCs, seeds, or schemas.
- Existing Persistence Gate promotion behavior or the completed W12-05/W12-07/W12-08 contracts.
- Companion allowlist policy or AUTH-02 cleanup / AUTH-03 denial behavior.
- Root dependencies, package manifests, and lockfiles.

## Test seam

Test the mounted `App` with the existing composition-owned Auth lifecycle and a controlled Supabase client. Observe the
route, header placement, accessible Auth Control/dialog, verified email, Auth API effects, delayed callback verification,
and URL cleanup. Keep direct lifecycle tests for races that cannot be observed reliably through the mounted app.

## Definition of Done

- Every Acceptance Criterion has explicit evidence in `## Resolution`.
- Targeted tests, the requested full `vitest run` for `packages/pic-web`, and `tsc --noEmit` pass on the final diff.
- Scope and dependencies remain intact; `git diff --check` and max-line-length checks pass.
- Ticket-scoped commit message begins `[AUTH-01]`; push only after the requested gates pass.

## Resolution

### Solution Path

- Added one `AuthControl` backed by the shared `AuthLifecycleContext`, placed in the existing `TherapeuticFrame`
  header on Main and in the Companion header. The authenticated UI shows the verified email and sign-out action;
  the signed-out UI opens the localized sign-in/registration dialog. Focus remains available through the dialog's
  accessible trigger and close behavior.
- Added email/password sign-in, name/email/password registration, localized feedback, and verification resend through
  existing lifecycle actions. These actions remain separate from Guest Finish and do not promote or reset Guest work.
- Added same-origin callback construction using the current origin and a `main` or `companion` return intent. The app
  waits for Supabase URL detection and identity verification before restoring the target and replacing callback data
  with a clean route URL.
- Kept both route branches under one `AppProviders`/Auth lifecycle. Same-owner token refresh retains the Companion
  subtree while identity is rechecked.
- Evidence: `auth-control.test.tsx` and `app-shell.test.tsx` pass together (9 tests). The mounted callback test uses
  Supabase `detectSessionInUrl`, an implicit-grant URL and a delayed `/auth/v1/user` response. The documented local
  suite passes (58 files, 587 passed, 5 skipped). `tsc --noEmit -p packages/pic-web/tsconfig.json` passes.

### Architectural Decisions

- Callback route intent is a non-secret query parameter; Supabase owns URL token/code parsing and session exchange.
- Auth state is shared above route selection, while route-local Guest and Companion state remains owned by its existing
  flow. A same-owner token refresh does not remount Companion.
- AuthControl is slotted into the existing header layout rather than fixed over content.

### Deviations and Remaining Gate

- The requested unfiltered `vitest run packages/pic-web/src` was executed and did not pass. It reported 56 passing
  files and 6 failing files/tests: five Supabase remote setup/network failures (including missing
  `PIC_REGISTRATION_TEST_EMAIL`) and one Auth route test timeout at the default 5-second limit under the full parallel
  run. The Auth and app-shell focused suite passes, and the documented local-only suite passes. No remote credentials
  or connectivity were available to resolve those five remote failures.
- The implementation and ticket remain `in-progress` until the unfiltered package gate is green. No AUTH-02 or AUTH-03
  implementation was started.
