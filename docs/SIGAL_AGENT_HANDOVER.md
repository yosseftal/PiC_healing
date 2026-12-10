# PIC Healing → Sigal Conversational Agent Handover

> **Audience:** Sigal's Claude-based conversational layer and the engineers integrating it.
> **Status:** Architecture and data handover, based on the active `PiC_healing` checkout on 2026-11-12.
> **Security:** This file intentionally contains public contracts and seed content only. It contains no credentials,
> personal session records, live database values, or connection strings.

## 1. Executive Overview

PIC separates a **Safe Container** from a **Conversational Layer**. The app owns identity, persistence, policy,
structured interaction, and user-controlled completion. Sigal's agent provides conversational explanations,
soft guidance, and muscle-test instruction through an intended Claude API integration. The agent must not become
the source of truth for identity, persisted facts, ratings, NEMAR answers, or completion state.

### Safe Container: app responsibilities

- Authentication and account ownership; Supabase Row Level Security (RLS) guards authenticated records.
- Local-first Guest inquiry and recovery, including a full Flight Mode path before the user elects to persist.
- A Persistence Gate that promotes Guest work only when a user chooses to anchor it through authentication.
- Entitlements/payment/grants as product responsibilities. **The entitlement/grant schema is explicitly out of scope
  in current domain decisions; do not assume it is implemented.**
- Structured UI and state: questionnaire, inquiry, Unified Player, navigation tree, tables/catalogs, drawers,
  ratings, chronology, and explicit Finish controls.
- Safe input/output boundaries for the future agent: the app should send only the minimum context needed and should
  validate agent output against app-owned schemas before rendering or persisting it.

### Conversational Layer: agent responsibilities

- Explain PIC concepts in warm, non-directive language and answer questions about the current step.
- Offer therapeutic context and muscle-test instructions only from approved content supplied by the app/content owner.
- Guide a conversation around app-provided state; return structured suggestions or explanation text where integration
  contracts require it.
- Never invent clinical instructions, diagnose, modify user-owned data, decide the user's NEMAR response, or claim
  a treatment succeeded. The Event Manager (EM) retains authority.

**Integration boundary:** no Claude API key or agent API contract is present in this repository. Keep provider secrets
server-side; never expose them in browser code, prompts embedded in static assets, handover archives, or logs.

## 2. Built Architecture and Behavior

### Core engine (`packages/pic-engine`)

- Modular domain engine using `RepositoryPort`; engine modules do not own concrete persistence adapters.
- NEMAR inquiry domain concepts cover Physical, Emotional, Energetic, and Conscious categories. The domain model
  documents category-level discovery followed by item-level atomic focus and optional category-pair mode.
- Atomic Discovery narrows one question at a time; Atomic Focus keeps one focus target and one step in view.
- The active repository includes a tracer-bullet catalog/player and guest-to-account promotion path. The four-domain
  Causes/Treatments catalog is a domain contract and future expansion area; do not infer a populated master catalog
  from the current three-row tracer-bullet seed.

### Unified Player

- One engine for treatment execution, using H3-defined Atomic Units and a Navigation Tree for non-linear movement.
- Flat persisted/ephemeral unit states: `unseen`, `in_view`, `skipped`, and `completed`. Viewing and navigating drive
  state transitions; there is no mandatory per-step completion gate.
- A Terminal NEMAR closing unit precedes Finish. “No” is an Integrating outcome, not failure. `[Finish Anyway]` is
  always available as the EM's sovereign bypass.
- Only Finish creates success metadata (including one `use_count` increment); an Integrating exit does not.
- Optional rationale is pulled from an immediate post-H3 blockquote and stays hidden unless requested. Reflection
  prompts are content units whose entry exposes the journal affordance.

### Questionnaire: current implementation (important correction)

The current implementation is **not three separate screens** for Listing → Priority → Rating. It uses one local,
reversible questionnaire draft: rows contain the topic name, an explicit initial intensity selection, independent
polarity, and manual move-up/down priority. This unified-row behavior supersedes the earlier three-pass outline.

- No domain group or server row is created merely by opening/editing the draft.
- The EM submits the whole validated draft; a joint-treatment muscle test follows. An answer is required before cloud
  anchoring for authenticated users.
- Initial intensity offers 1–10; polarity is independently Positive/Negative. Priority is manual, not inferred from
  ratings. Existing history is hidden in blind re-rating unless explicitly revealed.
- Stable row identities and a frozen submission support edits, return navigation, remounts, and safe retries.
- Reference: `docs/waves/wave-13/tickets/w13-01-instant-questionnaire-and-initial-rating.md` and tickets 02–05.

### Data sovereignty and Guest Mode

- Guest inquiry is local-first and can be completed without an account. It may evaporate if the user leaves without
  choosing persistence; there is no ownerless server record.
- The Persistence Gate is an explicit choice point. Authentication promotes the current Guest group/session in place
  with atomicity/idempotency expectations. The user can also choose to persist a group explicitly.
- Authenticated data is owner-scoped and protected by RLS. Global seed treatments are readable; per-user Player,
  library, and timeline rows are owned records.
- Offline sync conflict resolution and grants/entitlements remain separate open/out-of-scope design areas. Do not
  promise those semantics based only on local Guest behavior.

## 3. Domains, Content, and Schemas

### Four domain labels

| Canonical value | Hebrew |
| --- | --- |
| Physical | פיזי |
| Emotional | רגשי |
| Energetic | אנרגטי |
| Conscious | תודעתי |

These are NEMAR classification labels. They do **not** currently appear as a `domain` column on the tracer-bullet
`treatments` table or its three seed rows. Current treatment records are `id`, `title`, `structured_markdown`,
`content_format`, nullable `user_id`, and `created_at`. Do not assign a domain to a seed protocol without an
approved content classification.

### Current tracer-bullet seed catalog

Canonical source: [seed rows](../packages/pic-engine/src/tracer-bullet-seed-treatments.ts) and SQL
seed/schema: [tracer-bullet migration](../supabase/migrations/20260730194911_tracer_bullet_schema.sql).
The guest bundle and seed migration are expected to remain content-identical. These rows are public example content,
not private user data.

| Treatment title | Atomic Unit titles (`###`) | Domain |
| --- | --- | --- |
| Settling the Nervous System | Settle Into Stillness; Scan the Sensation; Release on the Exhale | Unclassified |
| Grounding Through the Feet | Feel the Ground; Root and Rise; Return to the Room | Unclassified |
| Loosening the Shoulders and Neck | Notice the Holding Pattern; Slow Rolls; Soften the Neck | Unclassified |

The Grounding protocol's final unit additionally demonstrates a GFM table, strikethrough, and task-list items.
Refer to the source files for exact text; avoid duplicating treatment text into agent system prompts unless the
content owner has authorized that use.

### Database contract (sanitized summary)

The tracer-bullet migration defines:

- `treatments`: hybrid shared/personal content (`user_id IS NULL` means global); RLS permits reads of global or
  caller-owned rows. Current seed writes are migration-owned.
- `player_sessions`: owner-bound player state, unit JSON, terminal response, success flag, integrating reason, and
  finish timestamp.
- `personal_treatment_library`: owner-bound treatment/library reference, `use_count`, provenance, and content fields.
- `timeline_events`: owner-bound chronological event with type, treatment/library/group references, and metadata.
- Existing profile/group/symptom data includes role/consent/auth timestamps, joint-treatment response, symptom polarity,
  and 0–10 intensity. RLS policies enforce owner scoping for user-owned records.

This handover is a schema summary, not a database dump. Never export `.env.local`, local logs, real database rows,
Auth users, access tokens, or production connection details.

### Structured Markdown contract

```markdown
### Atomic unit title
> Optional rationale, immediately after the H3 and authored by the content owner.

Primary instruction/content. GFM tables and task lists are supported by the renderer.

### Next atomic unit
Content for the next unit.
```

- Each `###` begins one ordered atomic unit. Parser output contains `unit_id`, `unit_order`, `unit_title`,
  `unit_content`, and nullable `unit_rationale`.
- One or more immediately following `>` lines become `unit_rationale`, separate from visible primary content.
- Reflection prompts are expressed as content units and surfaced by the Player; exact metadata conventions should be
  agreed before an agent emits them.
- Content parser source: `packages/pic-engine/src/content-parser/`.

### Core TypeScript shapes

```ts
type TreatmentListItem = { id: string; title: string };
type Treatment = {
  id: string;
  title: string;
  structured_markdown: string;
  content_format: string;
};
type AtomicUnitContent = {
  unit_id: string;
  unit_order: number;
  unit_title: string;
  unit_content: string;
  unit_rationale: string | null;
};
```

Canonical definitions: `packages/pic-engine/src/repository-port.ts` and `packages/pic-engine/src/content-parser/`.
The app's four-domain NEMAR labels are not a property of the `Treatment` type above.

## 4. Welcome, Help, and Immediate Follow-up

### Implemented today

- The welcome surface and revisitable education drawer already use approved `r1` Hebrew copy, with source provenance
  and English controls/fallbacks. See `packages/pic-web/src/education-content.ts`, `WelcomeScreen.tsx`, and
  `EducationGuide.tsx`.
- Questionnaire preparation is present before the unified draft. The education guide can return to the invoking
  questionnaire location while retaining draft work.
- Drawer infrastructure is `TherapeuticSheet`; current educational content is rendered through the education guide.

### Remaining content/UX follow-up

1. **Practical muscle-test instructions remain pending.** Wave 13 W13-07 explicitly left AC-01 open because a
   verified transcript/adaptation and approval are required. Do not write or generate physical instructions from
   inference. Obtain approved source content before adding it to the welcome, phase preparation, or help drawer.
2. **Confirm exact scope for per-phase introductions.** Because the current questionnaire is a unified draft rather
   than three sequential screens, any “top of each phase” change needs a revised product decision that names the
   actual screen/state. The approved welcome and general preparation already exist.
3. **Drawer return CTA:** the education flow already returns to the invoking questionnaire location. If copy/placement
   should be more explicit, use a clear localized “Return to questionnaire” action and preserve exact draft and
   navigation location; do not create a treatment, timeline event, or persistence side effect.

## 5. Security Audit and Export Boundary

Audit performed against the active `PiC_healing` checkout on 2026-11-12. The root `.env.local` exists locally and is
ignored by Git; its contents were not read or copied. `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`,
`*.env`, `.env.*` (while allowing `.env.example`), `node_modules/`, `dist/`, `coverage/`, `.scratch/`, and `*.log`.

- Git status was clean at audit time; tracked-file inventory contained no `.env*`, `.log`, SQLite, or database dump
  paths. `git check-ignore -v .env.local` confirmed the local environment file is ignored.
- A heuristic scan of tracked text found no private-key headers, JWT-shaped values, PostgreSQL connection URLs, or
  populated Supabase service-role/Claude credential assignments. The new handover was separately checked for these
  patterns and has no overlong lines.
- No secrets, private credentials, JWTs, connection strings, real user records, or private session logs are included
  in this handover. The repository contains test fixtures and code paths that refer to secret variable **names**;
  that is not evidence that their values are committed. Do not package test output, `.scratch`, local logs, or local
  environment files in Sigal's export.
- Ignored local `.env.local` and log files exist in the working checkout; their contents were not read and they are
  excluded from this handover. This is a scoped current-tree hygiene audit, not a full historical Git-object scan or
  live Supabase audit. It makes no claim about credentials previously committed in history or external systems.
  Rotate any key found in history or external distribution.

### Safe files to hand over

- This document and the linked source contracts/schemas above.
- `packages/pic-engine/src/tracer-bullet-seed-treatments.ts` (public seed example content).
- `supabase/migrations/20260730194911_tracer_bullet_schema.sql` and relevant additive migrations, after normal
  review for schema-only changes.

### Exclude from handover archives

- `.env*` (including `.env.local`), Supabase credentials, Claude/provider keys, JWTs, service-role keys, auth tokens.
- `.scratch/`, `*.log`, local browser/session artifacts, local database files/dumps, production exports, and any
  real user/session data.

## 6. Agent Integration Rules

1. Treat app-supplied facts as read-only context. The app owns identity, permissions, NEMAR answers, ratings, persistence,
   player progression, and Finish.
2. Keep explanations grounded in approved PIC content. Ask for clarification when required therapeutic material is
   absent; never fabricate a protocol, domain classification, diagnosis, or expected result.
3. Keep the user in control: recommendations are optional, the agent cannot mark units complete or force a positive
   outcome, and `[Finish Anyway]` remains an app-owned action.
4. Do not include secrets or more personal context than the specific conversation requires in model input, telemetry,
   or logs. Define retention/redaction behavior before enabling production calls.
5. Return content as data when structured output is requested; the app validates and renders it. Preserve Hebrew labels
   and locale/direction metadata supplied by the app.
6. Keep agent integration behind an explicit service boundary. No provider credential belongs in the browser bundle.

## 7. Reference Paths

| Concern | Source |
| --- | --- |
| Product language and domain invariants | `CLAUDE.md`, `CONTEXT.md`, `decisions.md` |
| Treatment seed rows and exact Markdown | `packages/pic-engine/src/tracer-bullet-seed-treatments.ts` |
| Treatment and persistence port shapes | `packages/pic-engine/src/repository-port.ts` |
| H3 Markdown parser | `packages/pic-engine/src/content-parser/` |
| Database schema, seed rows, and RLS | `supabase/migrations/20260730194911_tracer_bullet_schema.sql` |
| Questionnaire current behavior | `docs/waves/wave-13/tickets/w13-01-instant-questionnaire-and-initial-rating.md` |
| Welcome/guide status and practical-copy boundary | `docs/waves/wave-13/tickets/w13-07-welcome-text-guide-and-video.md` |
| Wave 13 integrated handoff and known limits | `docs/waves/wave-13/tickets/w13-09-integrated-journeys-and-wave-handoff.md` |

## Companion interface vocabulary

The Companion user-facing interface and model-directed language use **משתמשת/משתמש** (user). “Event Manager” remains the
internal PIC domain role and may be used in architecture contracts, but must not appear in Companion-facing UI, errors, or
addressing instructions.
