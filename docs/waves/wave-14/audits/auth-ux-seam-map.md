# Wave 14 auth UX seam map

**Baseline:** current `main` at task start.
**Authority:** user-approved AUTH-01/02/03 breakdown; only AUTH-01 implementation is currently authorized.

## Seam map

### App routing

- **Existing boundary:** `App` route hash to route component.
- **AUTH-01 ownership:** Shared provider and identity shell around both route branches.
- **Risk:** Must fix; `CompanionScreen` currently bypasses `AppProviders`.

### Auth identity

- **Existing boundary:** `SessionEngineProvider` to auth presentation store and hooks.
- **AUTH-01 ownership:** Subscribe once; present verified identity and expose Auth actions.
- **Risk:** Must fix; there is no ordinary Auth Control login or sign-out action.

### Account access

- **Existing boundary:** Composition-root `promotePathActions`.
- **AUTH-01 ownership:** Add Auth-only actions; do not use Guest promotion to sign in.
- **Risk:** Must fix; existing sign-in assumes a pending Finish.

### Registration

- **Existing boundary:** Composition registration to Supabase `signUp`.
- **AUTH-01 ownership:** Reuse SDK/config and add a dynamic same-origin return redirect.
- **Risk:** Must fix; preserve callback return intent and clean fragment/query state.

### Presentation

- **Existing boundary:** Mounted App, `TherapeuticFrame` header, and shared Radix dialog primitives.
- **AUTH-01 ownership:** Accessible header control/form; keep focus and route stable without covering frame content.
- **Risk:** Must fix; place the control in the existing frame header and preserve the `100dvh` shell.

### Verification

- **Existing boundary:** Supabase callback to verified Auth lifecycle state.
- **AUTH-01 ownership:** Restore destination after SDK session detection and verification.
- **Risk:** Must fix; no token parsing or localhost loop.

### Test boundary

- **Existing boundary:** Mounted App with a controlled composition Auth client.
- **AUTH-01 ownership:** Cross-route sign-in, registration, and callback journey.
- **Risk:** Must fix; prove Auth and route behavior externally, not through private hooks.

## Ticket dependency graph

AUTH-01 blocks AUTH-02 and AUTH-03; AUTH-02 also blocks AUTH-03. No ticket may bypass these edges.

## Invariants and limits

- Keep Auth identity separate from SessionEngine mode and Guest-work promotion.
- Preserve verified identity and confirmed-email rules from W12-05/W12-07/W12-08.
- Preserve Companion state across same-owner token refresh; clear it when Auth returns to the guest state.
- Keep React, UI, interaction, style and test changes in `packages/pic-web`.
- No engine, adapter, schema, migration, seed, dependency or lockfile change.
- AUTH-02/03 remain outside the active implementation authorization.
