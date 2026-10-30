# W13-R06 implementation brief

## R03/R05 execution frontier (2026-10-30)

The current user authorizes R03 and R05 in parallel from verified main checkpoint 7a653ec.
R01/R02/R04 are closed for local scope. After both new tickets pass review and integration, proceed directly to R06.
The earlier local-only verification restriction persists; full-root remote/network authentication remains deferred.
Use exact filename and embedded-describe exclusions; do not copy real .env files into worktrees.
Each branch owns an isolated checkout. R03 owns recovery/phase persistence; R05 owns accessibility/summary recovery.
Preserve stable data-navigation-focus tokens when changing accessible names; coordinate shared caller/composition edits.
The orchestrator resolves shared files at convergence, owns main/indexes and serializes browser ports 4173/4174.
All source must be frozen during final gates; save logs in the checkout's ignored .scratch directory.

### Strict local test selection

Filename exclusions alone are insufficient: promote-path.test.ts embeds five remote integration cases.
Run node node_modules/vitest/vitest.mjs run packages/pic-web/src with both filename exclusions
(--exclude "**/*.remote.test.*" and --exclude "**/happy-path-e2e.test.tsx") plus
--testNamePattern "^(?!.*promote path remote integration)" and --maxWorkers=2.
Record filtered remote cases distinctly from unavailable or failed local tests; do not execute their setup hooks.

## Parallel execution authority (current user charter)

R01 is closed at 626d2b4 (checkpoint HEAD 2749e51). Dispatch R02 and R04 in isolated checkouts.
Branch A executes R02 then R03. Branch B executes R04 then R05. Converge at R06 after both branches complete.
R05 may start independent summary/focus work after R04; its removal/Undo integration criteria still need R02 integrated.
The original functional R02 -> R05 edge remains a final acceptance dependency, not a prohibition on independent work.
The prior local-only verification instruction persists; remote network/auth gates remain unresolved requirements.
A generic full-root npm test checkpoint command does not silently restore the specifically deferred remote scenarios.

### Isolation and shared modules

Each branch has one isolated Git worktree beneath the ignored workspace .scratch directory.
R02 owns draft logic and questionnaire corrections; R04 owns shared frame/action/overlay layout.
Both may adapt questionnaire screen callers in their own checkouts. The orchestrator integrates both edits deliberately,
resolving shared SymptomAddStep/message/test-helper changes without dropping either branch's semantics.
Do not cherry-pick or alter the other checkout. No engine, adapter, SQL, seed, dependency or lockfile edits.
Browser runners share ports 4173/4174: obtain the orchestrator's execution slot before launching a browser suite.
All six original briefs are available. Per-ticket branch briefs and the ownership ledger supplement their frozen quotes.

## Current verification authority (2026-10-29)

The user subsequently directed: skip remote network authentication tests for now and proceed with local mounted
application suites and local browser tests inside `packages/pic-web`. Record unavailable remote integration gates
as unresolved verification requirements in each Resolution. Do not request a signup address or run remote suites.
This later directive supersedes the original full-root/remote execution gate for the current implementation pass.
Local implementation completion does not certify remote integration or overall product readiness.

## Identity

- **Ticket:** W13-R06 — Verify the assembled refinement journey and publish its readiness evidence
- **Wave:** W13-R. **Baseline:** 6152e16 plus closed prerequisite commits.
- **Escalation:** report conflicts to the orchestrator; resolve using the frozen spec and domain records.
- **Authority:** user explicitly authorized all six implementations on 2026-10-29, in serial order.

## Permissions

Read-write: active ticket Resolution and packages/pic-web only.
Primary owned paths under packages/pic-web/src unless specified: web tests/browser journeys and bounded web integration fixes;
refinement evidence and handoff documentation.
Read-only: CONTEXT.md, decisions.md, CLAUDE.md, AGENTS.md, public engine/port interfaces, frozen specifications.
Off limits: engine/adapters and their tests; SQL/migrations/seeds; dependencies/lockfiles; unrelated content.
The orchestrator owns suite indexes, handoffs and commits; do not commit shared files independently.

## Frozen requirements (verbatim)

Implementation, styles, fixtures and test edits stay strictly inside `packages/pic-web`.
Only this ticket's Resolution and the refinement specification/indexes may be updated outside that package.
Do not edit `packages/pic-engine`, adapters, their tests, migrations, seeds, root dependencies or lockfiles.
Use the existing public engine/composition seams. If a required capability is absent, report the bounded contract gap;
do not bypass the Seam or expand scope without explicit authorization.

1. Extend integrated web journeys and their entry helpers to cover the assembled three-phase workflow.
2. Verify cross-ticket interactions, preserve original domain assertions, and resolve bounded web-only integration defects.
3. Investigate the two audit-observed local test failures without hiding them behind automatic retries or weakened assertions.
4. Run the full root and Chromium verification gates when their existing environment/authorization requirements are met.
5. Record per-criterion evidence, failures, reruns, skips, manual/remote limitations and the final source revision.
6. Update refinement status/index documentation and preserve historical original Wave 13 evidence.

## Out of scope

No engine/adapter test edits, schema changes, unrelated test rewrites, treatment-content changes, practical-guide approval, or
blanket waiver of missing remote/manual evidence.

Preserve the Safe Container: Dumb Reflection, Blind-by-Default, EM Sovereignty, owner/generation isolation,
durable manual priority, membership-answer validity, and DEC-018 promotion/Finish replay protections.
No remote mutation or migration is authorized merely by this ticket's documentation status.
Existing practical-guide copy and manual-QA exceptions remain visible.

## Acceptance Criteria (verbatim)


- [ ] **AC-01:** The assembled Guest journey and authenticated-entry journey satisfy all three phase boundaries and preserve exact
  ID-to-response associations.
- [ ] **AC-02:** An integrated backward-addition journey covers removal/Undo, Priority reconfirmation, Rating reorder, help,
  locale switch and supported reload.
- [ ] **AC-03:** Previously answered Yes/No groups require a fresh answer after additions; pure order changes retain the answer
  and durable priority.
- [ ] **AC-04:** Blind re-rating, contextual accessibility names, entry/return focus and initial summary Retry work together with
  shared navigation.
- [ ] **AC-05:** Production browser journeys verify consistent action slots and no document overflow in both locales and viewport
  sizes.
- [ ] **AC-06:** Terminal NEMAR No retains Finish Anyway, Persistence Gate and confirmed completion; supported promotion/retry
  cases preserve IDs and exactly-once use counts.
- [ ] **AC-07:** Pending writes, ownership/provider changes, stale callbacks, reset cancellation and uncertain retained drafts
  preserve existing safety contracts.
- [ ] **AC-08:** Existing affected unit/browser interactions are migrated from unified entry without dropping domain assertions or
  converting failures to skips.
- [ ] **AC-09:** The root typecheck, lint, dependency, full unit/integration and full Chromium suites pass on the final
  implementation revision, or unresolved gates are explicitly reported and closure withheld.
- [ ] **AC-10:** The two prior intermittent test failures are reproduced or investigated with recorded commands/results; unchanged
  serial reruns alone are not described as a clean original run.
- [ ] **AC-11:** Physical-device/native-screen-reader checks and remote validation have separate evidence/status; inherited
  exceptions are never silently closed.
- [ ] **AC-12:** Every upstream ticket has a complete Resolution with AC evidence; the final handoff distinguishes original Wave
  13 closure from refinement completion.


## Glossary injection

Event Manager chooses; UI reflects public engine state. Preserve Symptom Group, Inquiry Session, Integrating and Atomic Focus.
The approved refinement D3 bounds the inline initial-rating exception; historical blind re-rating remains atomic and 0-10.
Read the following verbatim applicable decisions together with the current refinement spec:

## DEC-009 — Symptom rating polarity, directional flexibility, and Smart-Link integration

**Status:** Agreed (2026-06-22, Yossef-Tal & Sigal) — resolves **GQ-006**

**Context:** **DEC-004** introduces blind re-rating of symptoms. **DEC-008** allows one timeline event (execution) to link to
multiple Symptom Groups. **GQ-006** asked: if a technique links to multiple groups with overlapping symptoms, how should ratings
work? Answer refines the rating model with **polarity** (directional, not intensity-only).

**Decision:**

1. **Exclusive Polarity (one rating per symptom at a time):** Each symptom carries **exactly one rating** at any given time.
   That rating has a **polarity** — either **Positive** or **Negative** — never both simultaneously. Polarity represents the
   **direction** or **valence** of the symptom's current state (e.g., "Back Pain" as Negative; "Back Strength" as Positive).

2. **Directional Flexibility (EM can flip polarity):** The Event Manager has **absolute authority** to **change the direction**
   of a rating (Negative ↔ Positive) during any rating update or refresh. This reflects real healing journeys where a
   **pain-oriented symptom** evolves into a **strength-oriented state** (e.g., from "Back Pain" [Negative] to "Back Strength"
   [Positive]). The EM may also rename or reframe the symptom name when changing polarity if they choose.

3. **Atomic Focus in Rating:** **Only one symptom** is rated at a time (maintaining Atomic Focus). A symptom **belongs to only
   one Symptom Group** at a time, ensuring the Work Session stays focused. (A symptom cannot be "shared" across groups.)

4. **Rating Opportunity Triggers (three modes):**
   - **Session-scoped suggestion:** During an Inquiry Session on a **specific Symptom Group**, the app **optionally suggests**
     refreshing ratings for **all symptoms in that group** — still one symptom at a time, in sequence if the EM chooses.
   - **Smart-Link suggestion (close the feedback loop):** When a timeline event (technique execution) is **linked** to a
     Symptom Group or a **specific symptom**, the system **proactively suggests** rating those associated symptoms. This
     closes the feedback loop between the execution and "The Center" (the body's information).
   - **Ad-hoc / anytime:** The Event Manager may **independently rate any symptom at any time**, outside of structured
     sessions or linking actions.

5. **No multi-group rating collapse:** When an execution **links to multiple Symptom Groups**, the rating(s) apply to
   **symptom(s) in the linked groups independently**. The EM does not rate "Group A's pain intensity" vs. "Group B's pain
   intensity" in a single action. Instead, if both groups contain relevant symptoms, the EM rates each group's symptoms
   **separately** (or not at all, if they choose). This preserves **Atomic Focus** and prevents confusion about symptom
   ownership.

**Refines:**

- **DEC-004 (Blind rating):** Adds **polarity** dimension and **directional flexibility** (EM can flip); rating applies per
  symptom, one at a time.
- **DEC-008 (Smart-Linking):** Introduces **Smart-Link suggestion** to proactively prompt rating when a technique is linked,
  closing the feedback loop with "The Center."

**Rationale:** Polarity and directional flexibility honour the **healing journey narrative** (pain → strength; fear → confidence).
Exclusive polarity + Atomic Focus keep the UX simple and non-overwhelming. Multi-link scenarios don't collapse into one rating
because each Symptom Group's symptoms are distinct Work Session concerns.

**Consequences:**

- Schema: symptom row includes **`polarity`** field (Positive / Negative) + optional **`intensity`** or **`strength`** field
  (magnitude, TBD in
  OpenSpec). Rating history tracks polarity changes and timestamps.
- UX / Inquiry Session:
  - When suggesting a rating, display **current polarity** (but allow EM to flip it).
  - During **Smart-Link→suggest-rating**, surface a modal or side panel: "This technique is now linked to [Group Name]. Would
    you like to
    rate symptoms in that group?" with an affordance to rate or skip.
  - Always rate **one symptom** per action; optionally chain to the next symptom if the EM wants (sequence mode for convenience).
- Copy: "Rate symptoms one at a time — each reflects how you're experiencing this part of your healing journey."
- Glossary: clarify **Polarity** (direction) vs. intensity / strength (magnitude, TBD).

---

---


## DEC-010 — Polarity and Intensity as independent dimensions

**Status:** Agreed (2026-06-22, Yossef-Tal & Sigal) — resolves **GQ-007**

**Context:** **DEC-009** introduces **Polarity** (Positive or Negative valence). **GQ-007** asked whether Polarity and
**Intensity**
(magnitude: 0–10) are separate data dimensions or linked/merged. Answer is **Option A: Separate**.

**Decision:**

1. **Independent Data Dimensions:** **Polarity** (direction: Positive or Negative) and **Intensity** (magnitude: typically 0–10)
   are **stored and tracked as separate fields** in the symptom rating record. This enables:
   - A symptom to **change polarity while maintaining magnitude continuity** (e.g., "Back Pain" 8/10 Negative → "Back Strength"
     2/10 Positive; the 2/10 reflects residual sensation, tracked consistently across the transformation).
   - Long-term analytics to **decouple valence from magnitude**, revealing pure growth trajectories regardless of how the EM
     currently frames the symptom.

2. **Unified UI Interaction (Atomic Focus):** Despite being separate in the data model, the UI presents Polarity + Intensity as a
   **single cohesive action** (e.g., polarity selection button, then intensity slider or step input). This maintains **Atomic
   Focus** and avoids cognitive overload—the EM experiences one rating action, not two.

3. **Future Analytics & AI:** Separating magnitude from valence is a standard practice in data science and supports future **AI
   agents** in identifying **patterns of growth** (declining intensity / increasing ease) across symptom reframings, without
   relying on label consistency.

4. **Intensity Scale (deferred to OpenSpec):** The specific range (0–10), directionality (does higher = better
   or worse?), and semantics (e.g., "intensity of pain" vs. "strength of ease") are TBD in OpenSpec. The architectural decision
   here is that the fields are **independent**, not the specific scale.

**Rationale:** Decoupling polarity and magnitude preserves data integrity, supports long-term insight, and future-proofs analytics
without complicating the present-moment UX.

**Consequences:**

- Schema: symptom rating record includes separate **`polarity`** (enum: Positive / Negative) and **`intensity`** (integer: 0–10)
  fields, plus `timestamp`, `history` (for tracking changes).
- Blind (re-)rating UX: when the EM rates, the system can hide/show prior polarity and intensity independently (e.g., hide both,
  or show only polarity to hint at direction but hide magnitude). Details in **GQ-008** (next).
- Analytics: query patterns like "all symptoms trending toward lower intensity" or "polarity-flipped symptoms that maintained
  low magnitude" become straightforward.
- Copy: "Rate the strength and direction—they tell your story separately."

---

---


## DEC-011 — Blind rating UX: both dimensions hidden by default, with easy override controls

**Status:** Agreed (2026-06-22, Yossef-Tal & Sigal) — resolves **GQ-008**

**Context:** **DEC-010** establishes Polarity and Intensity as independent fields. **GQ-008** asked: during blind re-rating, which
prior rating dimensions should the system show or hide? Answer is **Option A with an override affordance**.

**Decision:**

1. **Default: Both hidden (strongest bias prevention):** When offering a **blind re-rating** session, the system **hides both
  prior
   Polarity and prior Intensity** by default. The Event Manager rates fresh, with zero anchoring to the old state. This maximizes
   the integrity of the blind rating and prevents magnitude/polarity anchoring bias.

2. **Easy override controls (user autonomy):** The Event Manager can **easily request** to reveal one or both prior dimensions
   during the rating session via a simple affordance:
   - "Show prior polarity?" [toggle/button]
   - "Show prior intensity?" [toggle/button]
   - Or a combined "Show prior rating?" [toggle] if the EM wants both at once.
   - These controls are **always accessible**, not buried or punitive (e.g., no "click here to reduce bias protection").

3. **Rationale for override:** Respects **Event Manager ownership** — the EM may have legitimate reasons to see prior state
   (e.g., to remind themselves of context, to double-check consistency, or to intentionally track continuity). The system
   defaults to blind integrity but trusts the EM to choose otherwise when they need it.

**Refines:**

- **DEC-009 & DEC-010 (Blind rating):** Adds concrete UX rules: default both hidden, easy toggle to reveal.

**Rationale:** Blind rating integrity by default + EM sovereignty via easy override = best of both worlds.

**Consequences:**

- UX: When entering a blind re-rating flow, display a simple prompt or modal:
  ```
  "Rate this symptom (prior rating hidden to reduce bias)"
  
  ☐ Show prior polarity?
  ☐ Show prior intensity?
  
  [Polarity selection] [Intensity slider/input: 0–10]
  ```
  Checkboxes update the UI in real-time if tapped.
  
- Copy: "We hide your prior rating by default to keep your answer fresh. Check below if you'd like a reminder."
- Accessibility: Ensure toggle affordances are keyboard-navigable and screen-reader friendly.

---

---


## DEC-013 — Symptom Group lifecycle: perpetual with optional user-initiated archival

**Status:** Agreed (2026-06-22, Yossef-Tal & Sigal) — resolves **GQ-010**

**Context:** **DEC-002** establishes Symptom Groups as persistent **Work Sessions** (healing threads). **GQ-010** asked whether a
Symptom Group ever reaches a "done" or "archived" state. Answer is **Option A with user control**.

**Decision:**

1. **Perpetual by Default (No Forced Closure):** Symptom Groups are **never automatically marked as "done"** or hidden. They
  remain
   **perpetually available** in the EM's Symptom Group list and can be re-opened anytime. This honors the **self-healing as an
   ongoing journey** principle and avoids creating a sense of finality or forced closure.

2. **User-Initiated Archival (Optional):** The Event Manager may **manually archive** a Symptom Group at any time via a simple
  action
   (e.g., "Archive this group" button in group settings). Archived groups:
   - Move to an **"Archived"** or **"Inactive"** tab / view.
   - Remain fully **searchable, accessible, and restorable**.
   - Can be **un-archived anytime** if symptoms resurface or the EM wants to revisit them (e.g., full undo).

3. **No Forced Dormancy:** The system does **not** automatically transition a group to dormant or archived states based on
  inactivity
   timers or other heuristics. **Only the Event Manager decides** when a group feels "complete enough" to archive.

4. **Perpetual Timeline:** All documentation, ratings, and Integrating treatments remain **permanently** in the Work Session
  history,
   whether the group is active or archived.

**Rationale:** Perpetuity + user control honors the **Ownership** pillar (EM decides when/if to archive) and the self-healing
continuum
(no false endpoints). Archival is a convenience feature for decluttering active views, not a lifecycle gate.

**Consequences:**

- Schema: Symptom Group row includes optional **`archived_at`** timestamp (null = active; set = archived). No cascade effects.
- UX:
  - Symptom Group list shows **Active** tab by default.
  - **Archived** tab / filter for archived groups.
  - "Archive" / "Unarchive" buttons in group settings (always available).
  - Archived groups remain visible in search results and Smart-Linking flows.
- Copy: "Archive a group when you want to focus on others. You can restore it anytime if symptoms return."

---

---


## DEC-014 — NEMAR inquiry flow: organic sequencing, self-sabotage as symptom, multi-layered logging

**Status:** Agreed (2026-06-22, Yossef-Tal & Sigal) — resolves **GQ-011**

**Context:** **DEC-001** defines Atomic Focus per Inquiry Session (one focus target). **GQ-011** clarified the mechanics of
the two
NEMAR paths (Left: root cause diagnosis; Right: treatment selection). Answer is **Option C (Organic Flow)** with Self-Sabotage
redesigned as a dynamic symptom, and session documentation split into unit-level + session-level records.

**Decision:**

1. **Self-Sabotage as a Dynamic, Group-Specific Symptom (not a separate gate):**
   - **"Self-Sabotage"** (הכשלה עצמית) is **not** a mandatory pre-session check. Instead, it is a **symptom that can be added
     to any
     Symptom Group** at any time.
   - Each Symptom Group has its **own independent instance** of the Self-Sabotage symptom (if included), with independent
     **Polarity** and **Intensity** ratings (0–10).
   - Once a Self-Sabotage symptom is present in a group, the "safety check" is **satisfied by the standard symptom rating
     workflow** (blind re-rating, polarity flip, intensity update) — **no separate "Safety Check" UI flow** needed.
   - The EM may add or remove the Self-Sabotage symptom from a group based on current relevance.

2. **Organic Path Selection & Continuity (Option C):**
   - An Inquiry Session on a Symptom Group supports **organic flow** between Left (diagnose root causes) and Right (select
     treatments).
   - The session remains **anchored to one focus target** (one Symptom Group), honoring **Atomic Focus** on the group itself.
   - Within that group, the EM may:
     - Ask Left-path NEMAR questions (using a **Causes Table**) to diagnose causes.
     - Ask Right-path NEMAR questions (using a **Treatments Table**) to select treatments.
     - Execute treatments in the Player.
     - Return to Left or Right paths at any time during the same session.
   - **No prescribed order.** The body's NEMAR guidance (real-time muscle testing) directs the flow.

3. **Multi-Layered Documentation (Unit + Session audit):**
   - **Unit-level documentation:** Every individual unit of work (each cause diagnosed, each treatment executed) receives:
     - Its own **timeline entry** (log_type: 'cause_identified', 'treatment_executed', etc.).
     - Its own **documentation/note** (captured in Reflective Journal or inline during session).
   - **Session-level documentation:** In addition, the system maintains a **comprehensive session audit** that:
     - Records all units executed within that specific Inquiry Session.
     - Preserves the **chronological flow** of the session (EM navigated Left → Right → Left → Player, etc.).
     - Captures **session-level context** (mood, insights, blockers encountered during the session).
   - Both levels coexist: granular unit logs + holistic session story.

4. **Causes Table & Treatments Table:**
   - **Causes Table:** A structured reference of potential root causes (system-provided, group-specific, or EM-customized).
     EM muscle-tests Left-path NEMAR questions to narrow down actual causes for the group.
   - **Treatments Table:** A structured reference of available treatments/techniques (system-provided, course-derived, or
     EM-customized). EM muscle-tests Right-path NEMAR questions to select what to execute.
   - Both tables are **Smart-Linkable** to Symptom Groups; the EM may attach causes/treatments to group documentation.

5. **Atomic Discovery Mechanics (Category → Item Progression):**
   - **Category-level NEMAR inquiry (first):** Before drilling down into items, the EM muscle-tests a category question:
     - "Is the most **NEMAR** cause **Physical**?" / "Is the most **NEMAR** treatment **Energetic**?" etc.
     - Four categories: Physical, Emotional, Energetic, Conscious (system-defined, extensible).
   - **Item-by-item discovery (after category selected):** Once a category is chosen, the system presents items **one-by-one**:
     - "Is **'Being Worthy'** the most **NEMAR** cause for me right now?"
     - "Is **'Ocean of Thoughts'** the most **NEMAR** treatment for me right now?"
     - Maintains **Atomic Focus**: one question at a time, one item tested per step.
   - **Result:** EM narrows down from category → specific item without cognitive overload.

6. **Intuitive Choice Rule (Global Logic Exception):**
   - **Global NEMAR answer:** If the EM muscle-tests a **category-level or whole-table NEMAR question** 
   (e.g., "Is there a **NEMAR** treatment for me in this category?") and the body responds with a 
   **clear global 'Yes' or global 'No'** (not a specific item), the system **bypasses atomic item-by-item discovery** 
   and displays the **entire table** to the EM for **intuitive selection**.
   - **Intuitive choice UX:** EM scans the full table and selects what *feels* right, without being forced through 
   10+ NEMAR questions.
   - **User preference overrides:** The EM can set system-wide defaults to:
     - **"Always show entire table"** (skip Atomic Discovery entirely, show full table by default).
     - **"Always show entire category"** (skip item-by-item after category selection, show full category by default).
   - **Pairwise Category Testing (optional):** When viewing multiple categories 
   (e.g., Physical, Emotional, Energetic, Conscious), the EM can request **"Show categories two by two"**: 
   system asks NEMAR about pairs ("Is it **Physical OR Emotional**?"). Only if the answer is **Yes**, 
   the system splits into **two separate NEMAR questions** ("Is it **Physical**?" and "Is it **Emotional**?").
     This keeps category discovery efficient while respecting the body's binary choices.
   - **Rationale:** Honors the body's intelligence — sometimes the body says "all of these could help" (global Yes) or "none
     of the standard
     causes fit" (global No), and the EM needs visual context to make the final choice.

7. **Scope Definition & Completion Verification (Additional NEMAR Questions):**
   - **Scope question (before starting work):** "Is it **NEMAR** to treat the **entire symptom list** together 
   [in this session]?" If No, EM may narrow scope to specific symptoms.
   - **Completion question:** "Is it **NEMAR** that this treatment has finished successfully?" — **superseded (2026-07-13,
     GQ-024)** by the mandatory **Terminal NEMAR** Atomic Unit (**DEC-015** §7b), which precedes Finish rather than following
     it; a "No" response stays **Integrating** (DEC-006), never blocking the sovereign **[Finish Anyway]**.
   - The **scope question** above remains a **voluntary NEMAR inquiry** the EM can trigger, not a mandatory gate; the
     **completion question** is no longer voluntary — see Terminal NEMAR.

**Refines:**

- **DEC-001 (Atomic Focus):** Atomic Focus applies per **focus target** (Symptom Group), not per **path unit**. One group =
  one session;
  multiple causes/treatments within that session are supported.
- **DEC-002 (Work Session continuity):** Multi-layered docs enrich the group's persistent Work Session log with both granular and
  holistic narratives.
- **DEC-004 (Timeline):** Unit-level logs create additional timeline events; session audit provides cross-referencing.

**Rationale:** Organic flow honors the body's real-time guidance (NEMAR as a dynamic navigator, not a rigid gate). 
Self-Sabotage as a symptom simplifies UX (no special flow), increases relevance (group-specific), 
and aligns with the rating system. 
**Atomic Discovery** (category → item progression) maintains **Atomic Focus** while navigating complex tables—
no cognitive overload from asking 10+ individual questions. **Intuitive Choice Rule** honors moments 
when the body provides a global answer (Yes or No to whole category), allowing the EM to use intuition 
for final selection. Multi-layered docs preserve both precision (unit work) and narrative (session context).

**Consequences:**

- Schema:
  - Symptom Group row includes optional **`self_sabotage_rating`** (Polarity, Intensity, history). 
  Can be null if not added to group.
  - **Causes Table & Treatments Table** rows include **`category`** field (enum: Physical, Emotional, Energetic, Conscious).
  - Session/Inquiry record includes **`session_audit`** (JSONB or text) capturing all unit types and flow sequence.
  - Timeline events gain expanded **`log_type`** values: 
  'cause_identified', 'treatment_selected', 'treatment_executed', 'session_opened', 'session_closed', etc.

- UX (Inquiry Session on Symptom Group):
  - **No mandatory "Safety Check" step.** If Self-Sabotage symptom exists in group, EM rates it as part of group rating workflow.
  - **No "Choose Left or Right" picker.** EM flows organically: starts with Empty Vessel, then navigates to Causes Table or
    Treatments Table based on intent or body guidance.
  - **Atomic Discovery UI for Tables (configurable defaults):**
    - **User preferences:** EM can set system-wide defaults to:
      - "Always show entire table" (skip Atomic Discovery, show full table immediately).
      - "Always show entire category" (after category selection, show full category rather than item-by-item).
    - **Scope question (optional):** "Is it NEMAR to treat the entire symptom list together?" [Yes/No muscle test].
    - **Category selection (with pairwise option):**
      - **Standard:** "Is the most NEMAR [Cause/Treatment] **Physical** / **Emotional** / **Energetic** / **Conscious**?" 
        [One-at-a-time or direct picker].
      - **Pairwise mode (if EM prefers):** System groups categories two-by-two. NEMAR question: "Is it **Physical OR
        Emotional**?"
        If Yes, system then asks: "Is it **Physical**?" and "Is it **Emotional**?" separately to narrow further. If No, 
        system moves to next pair (e.g., "Is it **Energetic OR Conscious**?").
    - **Item-by-item after category (if not overridden by user preference):** 
    "Is **[Item Name]** the most NEMAR [Cause/Treatment] for me right now?" 
      [Presented sequentially, one item per screen—Atomic Focus].
    - **Intuitive Choice override:** If global NEMAR to category/table = Yes or No, display full table for intuitive scan +
      selection.
  - **Unit affordances:** "What did you discover?" (cause), "What did you execute?" (treatment) capture unit-level docs.
  - **Completion verification:** "Is it NEMAR that this treatment has finished successfully?" — this is the mandatory
    **Terminal NEMAR** (**DEC-015** §7b), presented **before** Finish, not an optional check afterward (superseded
    2026-07-13, **GQ-024**).
  - **Session audit:** At session close (or anytime), display/download comprehensive session log: "Today in this group: [causes
    diagnosed], [treatments run], [insights captured]."

- Copy: "Your body guides you. Diagnose causes, select treatments, or flow between them—whatever feels right. 
We ask one question at a time. When your body says 'yes or no to all,' we show you the full menu to choose from." 
or flow between them—whatever feels right. We log every discovery."

---

## Diagram: Inquiry Session Flow (Organic Multi-Path Model)

```
┌─────────────────────────────────────────────────────────────────┐
│                    INQUIRY SESSION ENTRY                         │
│                  (Anchored to one Symptom Group)                 │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                    ┌──────────┴──────────┐
                    ▼                     ▼
           ┌─────────────────┐  ┌─────────────────┐
           │  EMPTY VESSEL   │  │  GROUP RATINGS  │
           │ (Free writing)  │  │ (+ Self-Sabotage│
           │   OPTIONAL      │  │  if added)      │
           └────────┬────────┘  └────────┬────────┘
                    │                    │
                    └────────┬───────────┘
                             ▼
                   ┌─────────────────────┐
                   │  ORGANIC FLOW GATE  │
                   │  (Body guides EM)   │
                   └────┬────────────┬───┘
                        │            │
         ┌──────────────┘            └──────────────┐
         ▼                                          ▼
    ┌─────────────┐                        ┌─────────────────┐
    │  LEFT PATH  │                        │   RIGHT PATH    │
    │ (NEMAR on   │                        │  (NEMAR on      │
    │  Causes)    │                        │  Treatments)    │
    └────┬────────┘                        └────┬────────────┘
         │                                      │
         ├─ Cause identified                    ├─ Treatment selected
         │  [Timeline: cause_identified]        │  [Timeline: treatment_selected]
         │  [Unit doc captured]                 │  [Unit doc captured]
         │                                      │
         └──────────┬───────────────────────────┘
                    │
        ┌───────────▼───────────┐
        │  CONTINUE IN SESSION? │
        └───────┬───────────────┘
                │
     ┌──────────┴──────────┐
     │                     │
   YES                    NO
     │                     │
     ▼                     ▼
┌──────────┐        ┌────────────────┐
│ Back to  │        │ SESSION AUDIT  │
│ Organic  │        │ (Comprehensive │
│  Flow    │        │  session log)  │
│ (Left or │        │ [Session Finish│
│  Right)  │        │  Timeline]     │
└────┬─────┘        └────────┬───────┘
     │                       │
     └───────────────────────┼───────────────────────┐
                             │                       │
                      ┌──────▼──────┐     ┌──────────▼──────┐
                      │   PLAYER    │     │ REFLECTIVE      │
                      │ (Execute    │     │ JOURNAL         │
                      │ treatment)  │     │ (Optional)      │
                      └──────┬──────┘     └─────────────────┘
                             │
                      ┌──────▼──────────┐
                      │ Player Finish   │
                      │ (use_count +1)  │
                      │ [Timeline: tech │
                      │  _executed]     │
                      └────────┬────────┘
                               │
                      ┌────────▼────────┐
                      │ Integrating or  │
                      │ Continue in     │
                      │ Organic Flow?   │
                      └─────────────────┘
```

---

**Key Features of the Diagram:**

1. **Organic Flow Hub:** Once past Empty Vessel + Ratings, the EM flows freely between Left (Causes) and Right (Treatments).
2. **No Prescribed Order:** Multiple causes can be diagnosed before any treatment. Multiple treatments can be selected/executed.
3. **Unit-Level Logging:** Each cause identified and each treatment executed generates its own timeline entry.
4. **Session Audit:** At session close, a comprehensive record captures the entire session narrative.
5. **Player Integration:** Treatment execution (via Player) is one possible unit within the session, not the only path.
6. **Post-Player:** After Finish, EM can continue in the organic flow (more causes, more treatments) or close the session.

---


## DEC-015 — Unified Player: atomic units, visibility-based state machine, and sovereign completion

**Status:** Agreed (2026-06-27, Yossef-Tal & Sigal) — resolves **GQ-012**; **substantially amended (2026-07-02)** — resolves
**GQ-018** (Completion Semantics), fixing Audit Contradictions **1.1, 1.2, 1.3, 1.4**; **further amended (2026-07-13)** —
resolves **GQ-024** (Visibility-Based Completion & Terminal NEMAR), replacing GQ-018's manual "Done"/"Skip"/"Back" buttons and
"[Review Skipped]" / "[Finish Anyway]" terminal switch with automatic visibility-based state transitions and a mandatory
Terminal NEMAR unit that branches Finish availability; **further amended (2026-07-20)** — §4's success-metadata list no
longer includes a Diary-model timeline snapshot; Finish links the Timeline event to the Personal Treatment Library entry
only (resolves **GQ-025**, see **DEC-016** §5).

**Context:** **DEC-006** defines Player **Finish** (סיום) as the trigger for auto +1 use_count. **DEC-014** establishes Atomic
Discovery for treatment/cause selection. **GQ-012** originally refined Player architecture around **Event Manager Sovereignty**
and **Atomic Focus**, introducing a **Structured Markdown content pipeline**.

**Amendment (2026-07-02, GQ-018):** The Architecture Stress-Test found that DEC-006's "required steps" language, this decision's
"no validation gates" principle, and **DEC-016**'s separate Done/Skip/Back button set for courses described **three incompatible
completion models** for what should be one Player. This amendment replaces §1 and §4 below in full, and establishes **one**
state machine — the **Unified Player** — that governs **every** sequence of atomic content in PiC: standalone treatments,
techniques, and course lessons alike. §2 (Structured Markdown) and §3 (content pipeline) are retained essentially unchanged.

**Amendment (2026-07-13, Visibility-Based Completion — GQ-024):** Further refined the Unit-Level Actions model (§2) to replace
manual "Done"/"Skip"/"Back" buttons with an automatic visibility-based state machine. **Movement through content** (navigation or
rendering) now serves as the technical trigger for unit-state transitions, eliminating manual confirmation gates while preserving
the EM's agency via the container-level **Finish** action. This amendment also replaces GQ-018's "[Review Skipped]" /
"[Finish Anyway]" terminal switch (§4 below) with the mandatory **Terminal NEMAR** unit (§7b) as the sole gate before Finish,
and canonicalizes the Terminal NEMAR "No" response as **Integrating** (§4, §7b) — see the new **GQ-024** entry for full context.

**Decision:**

1. **One Player, One Model — the "Unified Player":**
   - There is **no functional distinction** between a "Treatment Player" and a "Course Player." Both are the same
     **Unified Player** engine: a sequence of **Atomic Units** — the umbrella term replacing the separate vocabularies of
     "Player step" (treatments) and "lesson block" (courses, **DEC-016**). Every Atomic Unit is authored in **Structured
     Markdown** (H3 = one unit, per §2 below).
   - A course's Atomic Units may include a **Treatment Reference** (**DEC-016** block type): entering it opens a **nested
     Unified Player instance** scoped to that protocol's own Atomic Units, governed by the identical state machine below.
     Nesting is expected and supported, not an edge case.

2. **Unit-Level State Transitions — Flat 4-State Model (Visibility-Based, No Manual Gates):**
   - **Atomic Unit states (flat enum):** Each Atomic Unit has a persisted state:
     - `unseen` — The unit has not yet been rendered or reached by the EM.
     - `in_view` — The unit is currently visible in the viewport (**ephemeral, session-based state**, not persisted to disk).
     - `skipped` — The unit was bypassed via a forward jump in the Navigation Tree (persisted, indicating "once passed over").
     - `completed` — The unit was engaged with (rendered and navigated past, persisted, indicating "fully engaged").
   - **State transitions — visibility and navigation triggers:**
     - `unseen` → `in_view`: Triggered when the unit is **rendered in the viewport** (automatic, no button required).
     - `in_view` → `completed`: Triggered when the EM **navigates to the next unit** (forward or backward, automatic).
     - `unseen` → `skipped`: Triggered when the EM **uses the Navigation Tree to forward-jump** past the unit without rendering it
       (intermediate units between current and selected are auto-marked `skipped`).
     - **Upgrade transition (re-engagement of skipped units):**
       - `skipped` → `in_view`: When a `skipped` unit is **revisited and rendered** (e.g., via backward tree navigation), it
         transitions to `in_view` per the visibility trigger.
       - `in_view` → `completed`: When the EM **navigates forward** from the re-engaged `skipped` unit, it transitions to
         `completed` (semantic result: the record "cleans" — what was skipped is now fully engaged).
   - **Both `skipped` and `completed` are "past" states — non-blocking:** Neither state blocks the EM's ability to progress
     forward, reach the final unit, or trigger the **Finish** action. The system treats both as "progressed beyond."
   - **EM agency preserved — backward navigation and revisiting:** The EM may navigate **backward** at any time to revisit prior
     units. Navigating backward to a `completed` unit **does not revert** it to `unseen`, `in_view`, or `skipped` — it remains
     `completed`. This preserves the non-linear therapeutic reality: revisiting content is "deepening," not "undoing."
   - **Exit during in_view:** If the EM exits the session while a unit is in `in_view` (rendered but not yet navigated past), that
     unit's persisted state remains **unchanged** (`unseen` or `skipped`). The transition to `completed` occurs only upon active
     navigation to another unit.
   - **Step Completion (unit-state transition) vs. Overall Success Declaration (Finish):** Unit-state transitions happen
     automatically and silently as the EM moves through content. They are **local**, **ephemeral** (in_view), or **persisted**
     (unseen/skipped/completed), and they are **not** success metadata. Overall success is declared only via the explicit
     **Finish** action at the container level (§4 below).
   - **No validation gates in unit-level logic:** The system never blocks the EM from progressing to the next unit, skipping
     forward via the Navigation Tree, or navigating backward. Movement is the EM's declaration of progress; the system honors it.

3. **Abolishing "Required" as a Technical Gate:**
   - **No unit — standalone step or course block — can block the EM from reaching "Finish."** There is no system-enforced
     "required steps" check anywhere in the Unified Player.
   - `is_optional` (and any course-side `is_required` flag) becomes a **purely editorial signal** from the content author
     (e.g. Sigal): a **display hint** only (such as subtle emphasis in the UI), **never** a technical condition the system
     evaluates before allowing Finish. This retires the "required steps" clause of **DEC-006** §1 and the "required blocks"
     gate of **DEC-016** §3–4 (see amendments to those decisions).
   - **Intuitive progression, unchanged from the original decision:** the EM decides when a unit is complete based on
     internal readiness (whether they fully executed the action, understood it, or intuitively chose to skip it).

4. **Container-Level Finish Action and Terminal Button Logic (Terminal-NEMAR Branch, resolves GQ-024):**
   - **Finish is the sole success trigger:** Available **only** after the **Terminal NEMAR** (§7b) has been engaged with a **Yes**
     response. The Terminal NEMAR is the mandatory final step preceding Finish (סיום) in all Unified Player instances. Pressing
     **[Finish]** (סיום) triggers **success metadata**:
     - If the instance maps to a Personal Treatment Library row: `use_count` +1 (**DEC-006**).
     - If the instance is a course: course status → `"Successfully Completed"` (**DEC-016** §4).
     - The Timeline event **links** to the Personal Treatment Library entry via `treatment_id` — **no snapshot is recorded**.
       Rendering always resolves through that entry's current **Pointer or Hard Copy** state (**DEC-016** §5, **GQ-025**).
   - **Terminal button behavior — conditional branching based on Terminal NEMAR response:** At the Terminal NEMAR unit:
     - **If the EM selects "Yes":** The system displays a standard **[Finish]** button. Pressing it triggers success declaration
       immediately, recording the session as `"Successfully Completed"` and incrementing success metadata.
     - **If the EM selects "No":** The specific remedial logic (what happens next) is TBD (awaiting therapeutic guidance). The
       label, however, is settled: the session is marked **Integrating** (בהטמעה) — the same non-failure state already used for
       ordinary mid-exits (**DEC-006** §2), never a new "incomplete" label. It is internally tagged `reason: 'terminal_nemar_no'`
       (vs. `reason: 'mid_exit'`) so analytics can distinguish the two paths, though both surface identically to the EM
       (resolves **GQ-024**). The EM retains sovereign access to **[Finish Anyway]** (see below).
   - **Sovereign bypass — [Finish Anyway] remains always available:** Regardless of Terminal NEMAR response or prior unit states,
     the EM may access **[Finish Anyway]** to force success declaration and close the session. This honors EM sovereignty: they
     are
     the director of their own process and may choose to complete even if the Terminal NEMAR indicates "No" or if prior units
     remain skipped. **[Finish Anyway]** always triggers success metadata (`use_count` +1, course completion) without judgment.
   - **Non-blocking sovereignty:** The Terminal NEMAR is a mandatory touchpoint but not a technical gate. The EM's choice is
     always respected and acted upon.

5. **No Auto-Decrement — "Revisiting" Is Not "Revoking":**
   - Navigating "Back" — at any point, including after Finish — is **"Revisiting."** It **never** decrements `use_count`,
     **never** un-marks `"Successfully Completed"`, and **never** alters any unit's stored state automatically. This
     retires **DEC-007** §1 (auto-decrement on back-navigation) in its entirety.
   - The **only** sovereign path to correct `use_count` after the fact is the **manual edit** in the Personal Treatment
     Library (**DEC-007** §2, unchanged) — an explicit EM reassessment, never inferred from navigation behavior.

6. **Persistence of Unit State Beyond Finish ("Deepening"):**
   - Every Atomic Unit's **automatically-computed state** — `completed` / `unseen` / skipped (subset of unseen) — is
     **permanently recorded** and remains available **after** a "Successfully Completed" or Finish declaration.
   - The EM may return to a "Successfully Completed" instance at any time and **"deepen"** into previously skipped or unseen
     units by navigating backward. Revisiting units causes their states to remain `completed` (revisiting does not revert state,
     per §2). The EM may engage the content more deeply, spend longer on reflection, or simply re-read for reinforcement.
   - **Deepening does not trigger a second Finish or a second `use_count` +1** (**DEC-006** §5) unless the EM explicitly starts a
     new session/run. The first Finish declaration is final for success metadata purposes; revisiting is pure learning, not a
     new attempt.
   - This models the therapeutic reality that healing content can be revisited and re-absorbed without ever having to "undo" a
     prior success to keep learning.

7. **Reflection Prompt Units (Standard Polymorphic Atomic Unit Type):**
   - A **Reflection Prompt** is a standard **Atomic Unit type** available in **any Unified Player instance** — treatments,
     techniques, courses, or any other content sequence. It is **not** course-specific.
   - When the EM reaches a Reflection Prompt unit in sequence (rendered in viewport via the visibility-based state machine in
     §2), the system **automatically surfaces a journal-input affordance** — this is simply what that unit *is*, not a forced
     interruption of the Unified Player model. The EM may enter reflective text inline.
   - The unit's state transitions automatically as the EM moves through content (per §2); entering text does **not** require
     explicit confirmation. **Progressing to the next unit** commits any entered text as a linked entry to the **Reflective
     Journal** (with automatic Smart-Link to the current context: the Symptom Group, course enrollment, or timeline event
     scope). If the EM navigates **backward** to revisit the Reflection Prompt unit, the journal entry is **preserved and
     editable**, supporting non-linear reflection.
   - **No manual "Done" button required** — the automatic state transition (movement/visibility) serves as the submission
     trigger. The EM's agency is preserved entirely: they may spend as long as they like on a Reflection Prompt before moving
     forward, or skip it entirely by navigating forward without engaging.

7a. **Navigation Tree — Exclusive Non-Linear Manual Navigation:**
   - **Exclusivity principle:** The **Navigation Tree** (a hierarchical outline of all Atomic Units in the sequence) is the
     **only** manual mechanism for non-sequential movement within the Unified Player. There is **no "Skip" button** in the
     primary Player UI.
   - **Navigation Tree representation:** The tree displays all H3-defined Atomic Units as selectable nodes, ordered sequentially.
     The EM's current position is marked. The tree is always accessible during a Player session.
   - **Forward jump via tree selection (setting the skipped state):**
     - When the EM selects a **future Atomic Unit** in the tree (forward of the current unit), the system automatically
       transitions all **intermediate units** (those between current and selected) from `unseen` to the `skipped` state.
     - The `skipped` state is a persisted "past" state indicating the unit was bypassed via forward jump, not engaged directly.
     - The EM may continue forward from the selected unit or may return to skipped units anytime via tree navigation.
     - **No blocking gates:** The `skipped` state does not prevent the EM from reaching the **Finish** action at the final unit.
   - **Backward navigation via tree selection (revisiting & upgrade path):**
     - When the EM selects a **previous Atomic Unit** in the tree (backward from the current unit), the system navigates to
       that unit and renders it for engagement.
     - If that unit is in `completed` state: Navigating backward **does not revert** it to `unseen`, `in_view`, or `skipped`
       — it remains `completed`. This preserves the non-linear therapeutic reality: revisiting is "deepening," not "undoing."
     - **If that unit is in `skipped` state (upgrade path):** Rendering the unit transitions it to `in_view` (per the visibility
       trigger in §2). When the EM **navigates forward** from this re-engaged unit, it transitions from `in_view` to `completed`
       (the record "cleans" — what was skipped is now fully engaged). This is a **metadata refinement only**, never blocking
       progress or triggering duplicate success metadata.
     - Backward navigation never decrements `use_count` or revokes a prior **Finish** declaration.
   - **Consistency across content types:** Navigation Tree logic applies uniformly to standalone treatments, techniques, and
     course lessons — all share the Unified Player engine and the same state-machine rules.

7b. **Terminal NEMAR — Mandatory Final Muscle Test Before Finish:**
   - **Mandatory sequence:** The Terminal NEMAR is now a **mandatory Atomic Unit** that must appear as the **final step** in every
     Unified Player sequence (treatments, techniques, courses), immediately preceding the Finish (סיום) action. The EM must pass
     through this unit to reach the final success trigger.
   - **Muscle Test Inquiry:** The Terminal NEMAR unit displays a binary inquiry:
     - **"Is it NEMAR that this [Treatment/Course/Technique] ended successfully?"**
     - The interface provides **Yes** and **No** buttons based on the EM's body response via muscle testing.
   - **The "Yes" Path (Success Flow):**
     - If the EM selects **Yes**, it indicates the therapeutic/learning process is complete and successful (per the body's
       wisdom).
     - The system enables the **[Finish]** (סיום) button, allowing the EM to trigger success metadata (`use_count` +1 for
       treatments, course status `"Successfully Completed"` for courses) and close the session.
   - **The "No" Path (Integrating Flow — Remedial Logic TBD):**
     - If the EM selects **No**, it indicates the process is not yet complete or successful.
     - **The state is canonically "Integrating" (בהטמעה)** — the same non-failure vocabulary used for ordinary mid-exits
       (**DEC-006** §2), tagged internally `reason: 'terminal_nemar_no'` for analytics only (resolves **GQ-024**). **Specific
       remedial logic (reminders, suggested re-attempt) is TBD — awaiting therapeutic guidance.** No new "in-progress" label is
       introduced; only the reason tag is new.
     - The system does **not** block forward progress; the EM retains sovereign access to the **[Finish Anyway]** branch (§4)
       regardless of Terminal NEMAR response, honoring their authority over their own process.
   - **Non-Blocking Sovereignty:** While Terminal NEMAR is mandatory to reach, the EM's sovereign bypass (§4, **[Finish Anyway]**)
     remains always available. The Terminal NEMAR is a mandatory touchpoint, not a technical gate.
   - **Consistency:** Applied uniformly to all Unified Player instances (standalone treatments, nested Treatment References in
     courses, and course lessons themselves).
   - **Interaction:** Terminal NEMAR is a standard Atomic Unit and follows all visibility-based state transitions (§2) and
     Navigation Tree rules (§7a). The EM may navigate backward to revisit the Terminal NEMAR anytime without revoking prior
     success metadata (§5).

8. **Structured Markdown as Content Standard (unchanged from original DEC-015):**
   - All treatments, protocols, techniques, and course lessons are authored or converted to **Structured Markdown**.
   - **Atomic rule:** every **H3 header (###)** in the document automatically defines one Atomic Unit.
     - Example:
       ```markdown
       ### Step 1: Relax Your Shoulders
       Take a deep breath and let your shoulders drop naturally.

       ### Step 2: Feel the Release
       Notice where you feel the release happening in your body.

       ### Step 3: Hold the Awareness
       Maintain this feeling for 30 seconds without forcing.
       ```
   - **Benefits:** Clear, simple parsing logic; easy for EM and course creators to add steps; consistent structure across all
     protocols.

9. **Content Transformation Pipeline — Unit Rationale Extraction:**
   - A **Content Parser** converts existing HTML content and future Structured Markdown into JSON Atomic Unit entries, with the
     following schema:
     - `unit_number`, `unit_title`, `unit_content` (primary therapeutic content)
     - `unit_order` (sequencing)
     - `unit_rationale` (optional, extracted via blockquote parsing — see below)
     - `is_optional` (optional, display hint only, non-enforced)
   - **Structured Markdown parsing rule for unit_rationale:**
     - Any **blockquote (>)** appearing immediately after an H3 header is extracted as the `unit_rationale` field.
     - Example:
       ```markdown
       ### Step 1: Feel Your Breath
       > This step activates parasympathetic nervous system awareness, allowing the body to recognize safety signals naturally.
       
       Take three slow breaths and notice where you feel the air moving in your body.
       ```
       Parsed as:
       - `unit_title`: "Step 1: Feel Your Breath"
       - `unit_rationale`: "This step activates parasympathetic nervous system awareness, allowing the body to
         recognize safety signals naturally."
       - `unit_content`: "Take three slow breaths and notice where you feel the air moving in your body."
   - **Ownership & Authority:** The `unit_rationale` content is 100% authored by the content creator (e.g., Sigal) and reflects
     their clinical/therapeutic reasoning. This architectural update provides the container only; therapeutic intent remains
     entirely theirs.
   - **Separation of concerns:** `unit_rationale` is persisted as distinct metadata in the JSON structure, separate from
     `unit_content`, enabling deepening without cluttering the primary unit view.
   - The parser applies uniformly to **all content types** (standalone treatments, techniques, and course lessons) processed by
     the Unified Player. If no blockquote follows an H3 header, `unit_rationale` is omitted or set to `null`.
   - Graceful degradation: If parsing fails, the unit falls back to a single `unit_content` container (no rationale layer).

9a. **The "Info" Affordance — Optional, Non-Blocking Deepening UI:**
   - **Purpose:** Surface the `unit_rationale` metadata without cluttering the primary unit view or interrupting Atomic Focus.
   - **Mechanism:** An optional, non-blocking UI affordance (e.g., a subtle "info" icon, label, or button) is displayed alongside
     or near the unit title when `unit_rationale` is present. Interaction is entirely optional.
   - **Pull-Based Visibility:** The rationale layer is **hidden by default**. It is only revealed when the EM explicitly requests
     it (e.g., by tapping the "info" icon). This preserves the primary unit's clarity and Atomic Focus (§1, DEC-001).
   - **Content and Intent:** When revealed, the `unit_rationale` displays the clinical/therapeutic reasoning authored by the
     content creator (e.g., why this step is included, what mechanism it targets). This context supports **deepening** — allowing
     the EM to understand the "why" behind the "what" without requiring it.
   - **Non-Blocking Navigation & Finish:**
     - Opening, reading, or closing the rationale layer does **not** affect unit state transitions (§2).
     - Interacting with rationale does **not** block forward navigation, backward navigation, or the **Finish** action.
     - The rationale layer is a **pure information layer**, never a gate.
   - **Consistency:** This affordance applies uniformly to all content types in the Unified Player (standalone treatments,
     techniques, and course lessons) where `unit_rationale` is present.
   - **Deferred to OpenSpec:** Button styling, icon design, accessibility, animation, and specific placement are deferred to the
     OpenSpec phase. This decision specifies the logical layer (hidden by default, optional interaction) only.

**Refines / Supersedes:**

- **Supersedes DEC-006 §1:** removes the "required steps" precondition; the `use_count` trigger is now purely "Finish at the
  final Atomic Unit of a library-mapped instance" (amended DEC-006, 2026-07-02).
- **Supersedes DEC-007 §1:** removes auto-decrement on back-navigation entirely (amended DEC-007, 2026-07-02).
- **Supersedes DEC-016 §3–4:** removes the "required blocks" gate; unifies course Player mechanics with this decision's
  visibility-based state machine instead of describing a separate button set (amended DEC-016, 2026-07-02).
- **DEC-001 (Atomic Focus):** Atomic Focus now applies uniformly to **one Atomic Unit at a time**, in **any** Unified Player
  instance — treatment, technique, or course lesson — collapsing what were previously two described navigation models into
  one.

**Rationale:** A single, content-type-agnostic Player removes the two-button-set contradiction (Audit 1.2) at its root: there
is only one Player component, one state machine, used everywhere. The **visibility-based state machine** (movement/rendering as
the trigger for unit-state transitions, per §2) removes the need for manual "Done"/"Skip"/"Back" buttons while preserving EM
agency through the container-level **Finish** action. Success becomes purely an act of EM declaration, never a computed gate.
Removing auto-decrement (Audit 1.3) closes the one place where the system silently overrode an EM's declared completion:
"Revisiting" is now always safe, never punitive. Persistence of unit state after Finish honors the non-linear, permeative
nature of healing (**CLAUDE.md** §2.E, §2.G) without requiring the EM to "undo" success in order to keep learning.

**Consequences:**

- **Schema:**
  - `player_steps` / `lesson_blocks` unify under a single **Atomic Unit** concept with the following fields:
    - `unit_state` (enum: `unseen` / `in_view` / `skipped` / `completed`). Ephemeral: `in_view` (session-based, computed
      in real-time); Persisted: `unseen`, `skipped`, `completed`.
    - `unit_title`, `unit_content` (primary therapeutic content, authored by content creator).
    - `unit_rationale` (optional, extracted from blockquote after H3 header; contains clinical/therapeutic reasoning).
    - `unit_order` (sequencing).
    - `is_optional` (optional, non-enforced editorial display hint; rename to `is_recommended` in OpenSpec).
  - The former `is_optional` boolean is retained **only** as a non-enforced editorial display hint (consider renaming to
    `is_recommended` in OpenSpec to avoid implying enforcement).
  - `inquiry_session` / `course_sessions` gain a `finished_at` timestamp (set only by the explicit Finish action) distinct
    from unit-level `unit_state` completion, and a `success_declared` boolean set **only** by Finish — never inferred.
  - `inquiry_session` / `course_sessions` also gain an `integrating_reason` enum (`mid_exit` / `terminal_nemar_no`, nullable
    when `success_declared` is true) — an analytics-only distinction; both values surface identically to the EM as
    **Integrating** (**DEC-006** §2, resolves **GQ-024**).
  - `protocols` / course tables retain `content_format` (enum: `structured_markdown`, `other`).
  - A viewport/render event triggers the `unseen` → `in_view` transition; a navigation-forward event triggers the
    `in_view` → `completed` transition (no manual buttons required).
  - **Unit Rationale metadata:** Extracted via blockquote parsing (§9), persisted separately from `unit_content`, surfaced via
    optional "info" affordance (§9a) with pull-based visibility (hidden by default).
  - **Flat 4-state transitions (§2):**
    - `unseen` → `in_view`: Unit rendered in viewport (automatic).
    - `in_view` → `completed`: EM navigates to next unit (automatic).
    - `unseen` → `skipped`: EM uses Navigation Tree to forward-jump past the unit (automatic).
    - `skipped` → `in_view` → `completed`: EM revisits skipped unit, renders it, then navigates forward ("upgrade" path,
      non-blocking metadata refinement, no duplicate `use_count` trigger).
  - **Navigation Tree state machine (§7a — exclusive non-linear navigation):**
    - Forward jump via tree selection: intermediate units `unseen` → `skipped` (persisted, enabling future deepening).
    - Backward navigation via tree selection: "Revisiting" — `completed` units never revert state, `skipped` units upgrade via
      the normal visibility-based transitions when re-engaged. No state reversion, no use_count changes, pure deepening.
    - Non-revocation principle: backward movement never decrements success metadata or undoes a prior Finish declaration.
    - Both `skipped` and `completed` are "past" states — neither blocks Finish action.
- **Player state machine (not UI/UX):** This decision specifies the **flat 4-state transition logic**:
  - Unit rendering → `unseen` to `in_view` (automatic).
  - Navigation forward / progression → `in_view` to `completed` (automatic).
  - Navigation Tree forward jump → `unseen` to `skipped` (automatic, intermediate units).
  - Navigation Tree backward to skipped unit → `skipped` to `in_view` (automatic render), then `in_view` to `completed` (automatic
    navigation, "upgrade" path).
  - Navigation backward / revisiting → remains in prior state (`completed` never reverts, `skipped` can upgrade), can re-engage
    for deepening (never revokes state or success metadata).
  - Terminal button display logic (§4) is computed from persisted `unit_state` values, not from UI interaction.
  - **Exclusive skipping via Navigation Tree (§7a):** The Navigation Tree is the **only** manual mechanism for setting the
    `skipped` state. There is **no "Skip" button** in the primary Player UI. Forward jumps via tree selection trigger automatic
    `unseen` → `skipped` transitions for intermediate units.
  - Button placement, visual styling, and interaction affordances are deferred to OpenSpec.
- **Player UX (deferred to OpenSpec):** This decision defines the state machine, not the screen. Button placement,
  visual styling, modal design, scroll mechanics, and viewport-detection methods all belong to OpenSpec. The state
  machine here is content-agnostic: HTML render, canvas, audio timeline, PDF viewport, etc., all trigger state
  transitions via the same visibility-based logic.
- **Content Pipeline (Unit Rationale Extraction):** HTML scraper intake → JSON Atomic Units with optional `unit_rationale`
  extraction (§9); new content authored directly in Structured Markdown with blockquote parsing for rationale (§9); graceful
  degradation to single `unit_content` if parsing fails. Rationale metadata is persisted separately and surfaced via optional
  "info" affordance with pull-based visibility — hidden by default, never blocking navigation or Finish.
- **Analytics:** `use_count` and course-completion metrics are now computed from one unambiguous trigger (Finish at the
  final Atomic Unit) — no dual interpretation across treatment vs. course contexts.
- **Terminal NEMAR — Mandatory Completion Validation (§7b):**
  - Terminal NEMAR is a mandatory Atomic Unit that appears as the final step before Finish (סיום) in all Unified Player instances.
  - Binary inquiry: "Is it NEMAR that this [Treatment/Course/Technique] ended successfully?" (Yes/No muscle test).
  - **Yes path:** Enables standard [Finish] button, triggering success metadata (`use_count` +1, course completion).
  - **No path:** Marks session as **Integrating** (`integrating_reason: 'terminal_nemar_no'`) — the same non-failure state as
    an ordinary mid-exit (**DEC-006** §2), never a new "incomplete" label. Specific remedial logic (what happens next) is TBD
    (awaiting therapeutic guidance); only the label and reason tag are settled (resolves **GQ-024**).
  - **Sovereign bypass remains always available:** [Finish Anyway] button available regardless of Terminal NEMAR response,
    honoring EM authority to close session on their terms.
  - Terminal NEMAR follows all visibility-based state transitions (§2) and Navigation Tree rules (§7a). Revisiting Terminal NEMAR
    never revokes prior success metadata (§5, §7b).
- **Copy:**
  - "Move through each part at your own pace — jump ahead using the outline whenever you're ready."
  - "When you reach the end, Finish is yours to declare, whenever you're ready — skipped units and all."
  - "Going back is just re-reading. Nothing you've already finished changes."
  - "Navigate your own path: step by step, or jump ahead with the outline."
  - "Each step has an optional 'why' — tap to learn the clinical reasoning behind it, or skip and just do."

---


## DEC-017 — Identity & Authentication: Guest Mode, the Persistence Gate, and Verified Sovereign Deletion

**Status:** Resolved (2026-07-20, Yossef-Tal & Sigal) — resolves **GQ-019**. Establishes the RLS anchor (`profiles.id` /
`auth.uid()`) required before any other schema design proceeds (unblocks **GQ-020, GQ-021, GQ-022**).

**Context:** The 2026-06-30 Architecture Stress-Test (Blind Spot 2.1) found no decision addressing the EM's account
model, authentication mechanism, or RLS anchor pattern — every table's `user_id` binding, and the README's data
sovereignty promise, depend on this. Three paths were drafted in `docs/grill-backlog.md`: magic-link-only (Path A),
social auth + biometric (Path B), and anonymous-first with account upgrade (Path C). The grill rejected Path C outright
— an anonymous-to-account migration period would leave data sovereignty unenforceable (no server record exists to
delete or export) — and adopted a hybrid of Path B with a deliberately bounded ephemeral mode.

**Decision:**

1. **Guest Mode (Ephemeral Inquiry):** An unauthenticated EM may run a **complete** NEMAR session — diagnosis and
   treatment selection, including the mandatory Terminal NEMAR — against a temporary, local-only **Guest Group**. This
   is a full "Value Moment," not a restricted demo; it honors "no barrier to starting your healing journey" without
   Path C's migration complexity, because Guest Group data is disposable by design.
   - Guest Group state lives entirely on-device (no server contact required), so it works in Flight Mode from the
     first moment of use.
2. **The Persistence Gate:** A registered account is required only at the point the EM tries to **anchor** the work —
   not to perform it. The gate triggers on:
   - Clicking **Finish** (סיום) in the Unified Player (Terminal NEMAR itself is pre-gate; only the Finish action that
     follows a "Yes" — or a sovereign [Finish Anyway] — is gated).
   - Attempting to sync a Reflective Journal entry to the Chronological Timeline.
   - Manually choosing to "Persist this Group" for future tracking.
   - **Promotion vs. Evaporation:** If the EM authenticates when the gate appears, the Guest Group and its findings
     are promoted in place to the new account's UUID — no separate migration step. If the EM closes the app without
     authenticating, the Guest Group evaporates. This trades unlimited anonymous accumulation for zero migration
     logic, and keeps the sovereignty promise intact (there is never a period where server-side personal data exists
     without an owning, authenticated account).
3. **Authentication mechanism (Path B):** Apple Sign-In / Google OAuth as primary, with an email Magic Link fallback.
   Required for App Store distribution (Apple Sign-In) and lowest friction for the majority of mobile EMs.
4. **Offline Resilience — Biometric Unlock with a bounded grace window:** After the first successful server
   authentication, the EM unlocks the local cache via biometric (Face ID / fingerprint) without contacting the server,
   supporting Flight Mode and multi-day retreats. This is bounded: the device stores `last_server_auth_at`; once **30
   days** have elapsed since the last successful server check-in, biometric-only unlock is disallowed and the EM must
   re-authenticate online before continuing. This preserves Flight Mode for realistic offline periods while ensuring a
   lost or stolen device cannot rely on biometrics indefinitely.
5. **Minimal profile schema:** `profiles` carries only what identity, consent, and the offline-auth window require:
   `id` (UUID, = `auth.uid()`), `email`, `consent_timestamp`, `role` (default `'event_manager'`), `last_server_auth_at`.
   `device_id` and `last_sync_at` are also reserved on the session/device model as **forward-compatible scaffolding**
   for **GQ-016** — this decision does **not** adopt a sync conflict-resolution policy; GQ-016 remains open.
6. **Account Deletion — Verified Sovereign Choice:** Deletion is never a single accidental click.
   - **Identity Lock (mandatory):** Before any deletion path is offered, the EM must perform a fresh re-authentication
     (Magic Link re-verification or a Social Auth re-prompt) to confirm the request comes from the verified account
     owner — protecting against a device left open to a family member, a child, or an opportunistic access.
   - **Choice, post-verification:** Only after re-auth, the EM chooses between:
     - **Immediate Delete:** a single-transaction, irreversible Cascade Hard-Delete of all linked Symptom Groups,
       Timeline events, and Personal Treatment Library rows — the literal reading of the manifesto's "absolute right
       to permanently delete... at any time."
     - **Safe Deletion (14-day recovery window):** the account is marked soft-deleted (access revoked immediately);
       an automated job hard-purges after 14 days unless the EM logs back in and reverses it. Exists because this is
       a healing app where self-sabotage and emotional volatility are named symptom categories — the sovereignty
       promise is honored either way (the EM's own request is what triggers eventual purge, with no staff
       intervention), but a misclick or a distress-driven impulse doesn't have to be irreversible.
   - Neither choice weakens the sovereignty guarantee: no data is retained against the EM's will, but "the will" being
     acted on is verified as genuinely theirs, and — in the Safe Deletion case — genuinely final.

**Explicitly deferred (not resolved by this decision):**
- **GQ-026 — Practitioner / Reciprocity Access Model:** third-party sharing, "Healing Circle" access grants, and any
  second user role are new product surface with no prior grounding in `CONTEXT.md` or `decisions.md`; split out as
  its own future grill question rather than folded into EM identity.
- **GQ-016 — Offline-First Sync:** conflict-resolution policy (e.g., Finish-Event-Only Sync) remains open; only the
  `device_id` / `last_sync_at` schema scaffolding is reserved here.
- **GQ-014 — Freemium Model:** entitlement/grant schema (`user_grants` for feature access) is untouched by this
  decision; `profiles.role` is an identity field, not an entitlement field.

**Rationale:**
- Guest Mode's full-fidelity NEMAR session (rather than a locked-down preview) is what actually demonstrates the
  product's core value before asking for commitment — matching the manifesto's "no barrier to starting" language
  more literally than a marketing-only free tier would.
- Evaporation-on-close is a deliberately simpler alternative to Path C's anonymous-to-account migration: there is
  never a window where personal data persists on the server without an authenticated owner, so the sovereignty
  promise never has an exception to explain.
- A bounded (30-day) offline grace window matches standard mobile session lifecycle norms and gives Flight Mode a
  concrete, auditable boundary instead of an undefined "trust forever" model.
- Verified Sovereign Choice treats "absolute right to delete" and "protect the EM from their own worst moment" as
  compatible, not competing — the EM still has the final word on both timing and irreversibility.

**Consequences:**

- **Schema:**
  - `profiles`: `id` (UUID, PK, = `auth.uid()`), `email`, `consent_timestamp`, `role` (enum, default `'event_manager'`),
    `last_server_auth_at` (timestamp), `deletion_status` (enum: `'active'` / `'pending_purge'`), `deletion_requested_at`
    (nullable timestamp, starts the 14-day Safe Deletion clock when set).
  - Session/device model: `device_id`, `last_sync_at` reserved (scaffolding only; no conflict policy attached yet —
    **GQ-016** remains open).
  - Every other table's RLS anchor is `WHERE user_id = auth.uid()` against `profiles.id`, unchanged from the existing
    migration (`supabase/migrations/20260308164004_initial_schema.sql`).
  - Guest Group data is **not** modeled in Supabase at all — it is a local-only (on-device) structure with no
    `user_id`, promoted (assigned a real `user_id` and inserted) only on successful authentication.
- **Auth flow:** Social Auth (Apple/Google) + Magic Link fallback via Supabase Auth; biometric unlock gates local
  cache access, itself gated by the 30-day `last_server_auth_at` check.
- **Deletion flow:** re-auth requirement precedes any deletion UI; Immediate Delete performs cascade hard-delete in
  one transaction; Safe Deletion sets `deletion_status = 'pending_purge'` and a scheduled job purges after 14 days
  unless the EM logs in and reverses it (clearing `deletion_status` back to `'active'`).
- **Copy:** Frame the account not as a barrier but as a "Safe Container" for healing wisdom already discovered in
  Guest Mode — the account is what makes the Finish the EM already earned actually stick.

**Deferred to OpenSpec / future grill:** GQ-026 (Practitioner/Reciprocity Access), GQ-016 (Sync conflict policy),
GQ-014 (Freemium/entitlement schema), exact re-authentication UX copy and Safe Deletion reminder cadence.

**Resolved:** GQ-019 → **DEC-017** (2026-07-20, Yossef-Tal & Sigal).

---


## DEC-018 — Atomic Promotion Idempotency & Finish Replay Guard (Tracer Bullet, 2026-08-15)

**Status:** Resolved (2026-08-15) — implements tracer-bullet spec §E idempotency guarantees landed in Waves 6–8.

**Context:** Guest→account promotion is a single Postgres RPC (`promote_guest_to_account`) that writes the Symptom
Group, symptoms, Player session, Personal Treatment Library row, and Chronological Timeline event in one
transaction. Client retries after a dropped response, and the post-promotion `SessionEngine` replay of a gated
Finish, must never double-increment `use_count` or append duplicate timeline rows.

**Decision:**

1. **Promotion idempotency key:** `PromoteGuestToAccountInput.idempotencyKey` is always the Guest Group's client
   UUID (`group.id`), reused as the eventual `symptom_groups.id`. A second RPC call with the same key and
   matching payload is a no-op; a mismatched payload rejects outright (see migration header on
   `promote_guest_to_account`).
2. **Payload fingerprint (`md5` hotfix):** The RPC fingerprints the incoming guest payload with core Postgres
   `md5()` (not `pgcrypto`'s `digest()`), because hosted Supabase environments may not expose `digest()` without
   an extension the function otherwise does not need. Fingerprinting detects same-key/different-payload abuse; it
   is not a cryptographic security boundary (`supabase/migrations/20260813173036_promote_guest_to_account_rpc_fix_digest.sql`).
3. **`promoted_session_ids` guard:** `personal_treatment_library.promoted_session_ids uuid[]` records which
   `player_sessions.id` values already received their Finish-side-effect `use_count` increment inside the RPC.
   `SupabaseRepository.incrementUseCount` no-ops when the idempotency key (the completing session's own `id`) is
   already listed — preventing a post-promotion `PlayerEngine.finish*` replay from double-counting.
4. **`used_increment_idempotency_keys` guard:** A dedicated `uuid[]` column on `personal_treatment_library`
   (matching the `promoted_session_ids` pattern) tracks per-session `incrementUseCount` keys for ordinary Finish
   retries (`supabase/migrations/20260814131500_used_increment_idempotency_keys.sql`, DEC-006).
5. **Session replay guard:** After a successful RPC, `SessionEngine.promote` detects when Finish side effects
   were already applied atomically (`promotionResult.timelineEvent.id === promotionResult.playerSession.id`) and
   marks `success_declared` on the persisted session **without** calling `PlayerEngine.finish` / `finishAnyway`
   again (`packages/pic-engine/src/session-engine/index.ts`).

**Consequences:**

- Adversarial promotion matrix (ticket 13): mid-transaction failure leaves zero rows; retry with the same key
  produces exactly one row-set and `use_count === 1`.
- Wave 8 happy-path E2E depends on this seam: gate → promote → authenticated mode with exactly one library
  increment and one timeline event.

**Resolved:** Tracer-bullet spec §E (Atomic Promotion) — operational idempotency layer for Waves 6–8.

---

## GQ-018 — Completion Semantics Canonicalization (2026-07-02)

**Status:** Resolved (2026-07-02, Yossef-Tal & Sigal) — amends **DEC-006**, **DEC-007**, **DEC-015**, **DEC-016**

**Context:** The Architecture Stress-Test (2026-06-29/30) identified four contradictions in the completion/use_count logic
spread across four decisions: **1.1** "required steps" (DEC-006) vs. "no gates" (DEC-015); **1.2** two incompatible Player
button sets (standalone Next/Finish vs. course Done/Skip/Back); **1.3** auto-decrement on back-navigation (DEC-007)
silently overriding EM declarations; **1.4** "required blocks" gating course completion (DEC-016) while simultaneously
claiming no technical gates exist.

**Resolution:** A single unified **Unified Player** state machine, fully specified in the amended **DEC-015**:

- **One Player, one model** for treatments, techniques, and course lessons — "Atomic Unit" replaces "step" and "block."
- **Unit-level actions** (Done / Skip / Back) are reversible, low-stakes, and identical everywhere. **Container-level terminal
  button
  logic** (refined 2026-07-06) branches conditionally at the final unit:
  - **If all units `completed`:** standard **[Finish]** → success declaration.
  - **If any unit `skipped` or `unseen`:** two explicit options — **[Review Skipped]** (navigate to first deferred unit, optional
    affordance) and **[Finish Anyway]** (success regardless) — both equally sovereign, neither gated or judged.
- **"Required" is abolished as a technical gate** — retained only as a non-enforced editorial display hint.
- **Terminal-button branching:** The EM sees mutually-exclusive active choices that reflect their unit states without judgment. 
  Both paths are sovereign.
- **Auto-decrement is removed entirely.** Back-navigation is "Revisiting," never "Revoking." The sole correction path for
  `use_count` is the sovereign manual edit already defined in DEC-007 §2.
- **Unit state persists after Finish**, allowing the EM to "deepen" into skipped units later without re-triggering success
  metadata.

**Amended decisions:** **DEC-006** §1 (removed required-steps precondition); **DEC-007** §1 (auto-decrement replaced with
"Revisiting is not revoking"); **DEC-015** (substantially rewritten — now the canonical Unified Player state machine);
**DEC-016** §3–4 (rewritten to defer to DEC-015 instead of describing a separate course Player model).

**Deferred to OpenSpec:** Specific label copy, button styling, and the "deepen later" re-entry UI. This decision defines the
Responsibility Switch logic (the branching between a single [Finish] and the dual [Review Skipped] + [Finish Anyway] choices), 
while the final interaction choreography and layout remain UI/UX concerns per the grill's structural directive.

**Resolved (total, updated):** **GQ-001** → **DEC-004**; **GQ-002** → **DEC-005**; **GQ-003** → **DEC-006**;
**GQ-004** → **DEC-007**; **GQ-005** → **DEC-008**; **GQ-006** → **DEC-009**; **GQ-007** → **DEC-010**;
**GQ-008** → **DEC-011**; **GQ-009** → **DEC-012**; **GQ-010** → **DEC-013**; **GQ-011** → **DEC-014**;
**GQ-012** → **DEC-015**; **GQ-013** → **DEC-016**; **GQ-018** → amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-02);
**GQ-024** → further amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-13).

---

## GQ-024 — Visibility-Based Completion & Terminal NEMAR Canonicalization (2026-07-13)

**Status:** Resolved (2026-07-13, Yossef-Tal & Sigal) — further amends **DEC-006**, **DEC-007**, **DEC-015**, **DEC-016**,
building directly on **GQ-018**'s Unified Player resolution.

**Context:** After GQ-018 closed Audit Contradictions 1.1–1.4 with a manual "Done"/"Skip"/"Back" unit-action model and a
"[Review Skipped]" / "[Finish Anyway]" terminal switch, that model was superseded in practice by two further refinements that
had only been written into **DEC-015**'s body directly, with no corresponding grill entry: (a) unit-level actions became fully
**automatic and visibility-based** (no manual buttons at all — movement and rendering are the triggers), and (b) the terminal
switch was replaced by a **mandatory Terminal NEMAR** unit ("Is it NEMAR that this ended successfully?") that branches Finish
availability on a Yes/No muscle test rather than on how many units were skipped. This left **DEC-016**, the **GQ-018** entry
itself, and `docs/grill-backlog.md` describing a model that no longer matched **DEC-015**'s actual text — a second, silent
layer of drift on top of the one GQ-018 had just resolved.

**Resolution:**

- **Unit-level actions are abolished as manual buttons.** The flat 4-state model (`unseen` / `in_view` / `skipped` /
  `completed`) transitions automatically via rendering and navigation (**DEC-015** §2). The **Navigation Tree** is the sole
  manual mechanism for non-sequential movement (**DEC-015** §7a). This retires GQ-018's "Done (בוצע)" / "Skip (דלג)" /
  "Back (חזור)" button vocabulary everywhere it still appeared (**DEC-016** §3, and course-specific copy).
- **The terminal switch is replaced by Terminal NEMAR.** GQ-018's "[Review Skipped]" + "[Finish Anyway]" branching (keyed on
  unit-skip counts) is superseded by a mandatory **Terminal NEMAR** Atomic Unit (**DEC-015** §7b) as the final step before
  Finish in every Unified Player instance, standalone or course-nested. A "Yes" response enables **[Finish]**; **[Finish
  Anyway]** remains sovereign and always available regardless of response.
- **The Terminal NEMAR "No" path is canonically "Integrating."** Rather than introducing a new label ("In-Process, Not Yet
  Complete"), the "No" response reuses the existing **Integrating** (בהטמעה) vocabulary already established for mid-exit
  sessions (**DEC-006** §2, **CONTEXT.md**). This is a **label-only** resolution: the session is internally tagged
  `integrating_reason: 'terminal_nemar_no'` (vs. `'mid_exit'`) purely for analytics — both surface identically to the EM. The
  **remedial logic** (what, if anything, happens next after a "No" response — reminders, suggested re-attempt, etc.) remains
  explicitly **TBD**, deferred to a future grill once therapeutic guidance from Sigal is available; it is tracked as remaining
  scope under **GQ-015** (Integrating Lifecycle).
- **No new decrement path.** GQ-018's removal of auto-decrement (**DEC-007** §1) is unaffected; visibility-based transitions
  and Terminal NEMAR introduce no mechanism that alters `use_count` outside of Finish or the sovereign manual edit.

**Amended decisions:** **DEC-006** §2 (Terminal NEMAR "No" clarified as non-incrementing, same as mid-exit); **DEC-007**
(reaffirmed, no substantive change); **DEC-015** (already amended in-line as of 2026-07-13; this entry documents that
amendment as its own tracked resolution); **DEC-016** §3–4 (button vocabulary and terminal-switch language updated to match).

**Deferred to OpenSpec / future grill:** Terminal NEMAR "No" remedial flow (reminders, re-attempt UI) — tracked under
**GQ-015**. Button/UI removal is a pure copy and interaction change; no new screens are implied beyond what **DEC-015**
already specifies.

**Resolved (total, updated):** **GQ-001** → **DEC-004**; **GQ-002** → **DEC-005**; **GQ-003** → **DEC-006**;
**GQ-004** → **DEC-007**; **GQ-005** → **DEC-008**; **GQ-006** → **DEC-009**; **GQ-007** → **DEC-010**;
**GQ-008** → **DEC-011**; **GQ-009** → **DEC-012**; **GQ-010** → **DEC-013**; **GQ-011** → **DEC-014**;
**GQ-012** → **DEC-015**; **GQ-013** → **DEC-016**; **GQ-018** → amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-02);
**GQ-024** → further amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-13); **GQ-025** → further amends **DEC-006,
DEC-015, DEC-016** (2026-07-20).

---

## GQ-025 — Timeline Snapshot Decommission & Hybrid Pointer-to-Copy Library Logic (2026-07-20)

**Status:** Resolved (2026-07-20, Yossef-Tal & Sigal) — amends **DEC-006** §1 (success-metadata description), **DEC-015**
§4 (Finish success metadata), **DEC-016** §5–6 (Content Versioning model).

**Context:** **DEC-016** §5 (the original "Diary vs. Toolbox" model) required a **textual snapshot** of the protocol to be
saved into `timeline_events` metadata on every Finish, purely to preserve "historical integrity." In practice this was
redundant technical noise: the Personal Treatment Library entry already carries the content, and a snapshot only froze it
at a moment in time — actively working *against* the manifesto's Ownership principle by preventing the EM's own refined
wisdom from reflecting in their own history. The grill confirmed a deliberate trade-off: the EM is the sovereign architect
of their journey, so if they refine a treatment, that refined content should be what their history shows, not a fossilized
copy of what they did before they learned better.

**Resolution:**

1. **No snapshot, anywhere.** The `timeline_events.snapshot` field is deprecated. A Timeline event links to a Personal
   Treatment Library entry via `treatment_id`; all rendering of past executions resolves through that entry, live.
2. **Hybrid Pointer-to-Copy entry state, keyed on existing fields:** no new orthogonal flag is introduced. Two new columns
   on `personal_library_entries` — `global_reference_id` (nullable FK → Treatments Table) and `protocol_content` (nullable
   JSONB) — combine with the existing `variant_type` enum to fully describe the state:
   - **Pointer** (`protocol_content IS NULL`): renders live from the Treatments Table via `global_reference_id`. Default
     for `'original'` and `'course_extracted'` entries until the EM edits them.
   - **Hard Copy** (`protocol_content IS NOT NULL`): renders from its own persisted content. Reached via a **Lazy Flip**
     (Copy-on-Write) the **first time** the EM edits an entry in **any** way — content or metadata, no distinction. Also
     the **immediate, default state** for self-invented entries (`variant_type: 'personal'`, `global_reference_id` NULL,
     `protocol_content` populated at creation — never `'original'`) and for every named **Personal Variant** (`variant_type:
     'personal'`, per **DEC-005** §2 — a deliberate fork is, by definition, always a content deviation, so it can never be a
     live Pointer; distinguished from self-invention via `source_metadata` parent link).
3. **"Historical integrity" is redefined as temporal/provenance integrity, not content-verbatim integrity.** Reviewing a
   past execution of a still-live Pointer entry shows **today's** guidance, even if the protocol's wording changed after
   that execution happened. This is an explicit, accepted trade-off — not an oversight — in service of a single always-
   current source of truth per entry.
4. **Glossary rename:** "Diary vs. Toolbox Model" → **"Linked Journey vs. Toolbox Model"** in `CONTEXT.md`, since the
   Timeline side of the pairing no longer behaves like a diary (a static written record) at all.
5. **Terminology unaffected:** "Treatments Table" and "Personal Treatment Library" remain the canonical glossary terms;
   "GTT" / "PTL" are informal shorthand only (e.g., in schema/technical discussion), not replacements.

**Amended decisions:** **DEC-016** §5 (fully rewritten — Pointer/Hard Copy hybrid replaces static snapshot), §6 (Content
resolution rewritten), Consequences (schema: add `global_reference_id`, `protocol_content`; deprecate `timeline_events.
snapshot`); **DEC-015** §4 (success-metadata list no longer includes a snapshot); **DEC-006** §1 (success-metadata
description retracts any snapshot implication; `use_count` +1 behavior on Finish is otherwise unchanged).

**Rationale:** Removing the snapshot eliminates a redundant, ever-growing data structure whose only purpose was freezing
content the EM might legitimately want to keep improving. The Pointer-to-Copy model gives the same practical guarantee
("the EM's own record reflects what they actually rely on") with one row per logical treatment instead of one row plus N
frozen copies, and makes explicit — rather than accidentally implied — that Sigal's live updates flow through to the EM
automatically until the EM chooses to take ownership of their own copy.

**Consequences:**

- Schema: see **DEC-016** Consequences (`personal_library_entries.global_reference_id`, `personal_library_entries.
  protocol_content`; `timeline_events.snapshot` deprecated).
- Rendering: every surface that displays "what a past execution was" must fetch through `personal_library_entries` via
  `treatment_id` — never from a stored snapshot value, which may still exist in old rows but should no longer be read.
- Copy: avoid language implying the Timeline "remembers exactly what you did" for Pointer entries; frame it instead as
  "your current guidance for this treatment," consistent across past and future.

**Deferred to OpenSpec:** Any data migration plan for previously-collected `timeline_events.snapshot` values (out of scope
for this documentation-only decision).

**Resolved (total, updated):** **GQ-001** → **DEC-004**; **GQ-002** → **DEC-005**; **GQ-003** → **DEC-006**;
**GQ-004** → **DEC-007**; **GQ-005** → **DEC-008**; **GQ-006** → **DEC-009**; **GQ-007** → **DEC-010**;
**GQ-008** → **DEC-011**; **GQ-009** → **DEC-012**; **GQ-010** → **DEC-013**; **GQ-011** → **DEC-014**;
**GQ-012** → **DEC-015**; **GQ-013** → **DEC-016**; **GQ-018** → amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-02);
**GQ-024** → further amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-13); **GQ-025** → further amends **DEC-006,
DEC-015, DEC-016** (2026-07-20).

---

## GQ-019 — Authentication & User Identity (2026-07-20)

**Status:** Resolved (2026-07-20, Yossef-Tal & Sigal) — resolves to **DEC-017** (new decision, not an amendment).

**Context:** See **DEC-017** for the full context — this entry is the grill-log record. Identified as a ⚠️ BLOCKER in
the 2026-06-30 Architecture Stress-Test (Blind Spot 2.1): no table's `user_id` / RLS anchor could be designed without
an identity model, making this the mandatory prerequisite to GQ-020 (Causes/Treatments Schema), GQ-021 (Intensity
Scale), and GQ-022 (Library Sync Protocol).

**Resolution summary:** Path C (anonymous-first with account upgrade) rejected outright — the migration window
breaks the data sovereignty guarantee. Adopted a hybrid of Path B (Social Auth + Magic Link fallback + biometric
unlock) with a **Guest Mode** that permits a **complete** NEMAR session (not a restricted preview) on ephemeral,
local-only data, gated only at the point of **Finish**, Journal sync, or explicit "Persist this Group" — the
**Persistence Gate**. Biometric-only offline access is bounded to a 30-day grace window since `last_server_auth_at`.
Account deletion follows a **Verified Sovereign Choice** flow: mandatory re-authentication, then a choice between
Immediate Delete and a 14-day Safe Deletion recovery window. Full decision recorded as **DEC-017**.

**Explicitly split out / deferred during the grill:**
- **GQ-026** (new) — Practitioner/Reciprocity Access Model ("Healing Circle" third-party sharing) — flagged as new
  product surface with no grounding in existing domain docs; not resolved here.
- **GQ-016** (existing, remains open) — Offline-First Sync conflict-resolution policy; only `device_id` /
  `last_sync_at` schema scaffolding reserved by **DEC-017**.
- **GQ-014** (existing, remains open) — Freemium/entitlement grant schema untouched by this decision.

**Resolved (total, updated):** **GQ-001** → **DEC-004**; **GQ-002** → **DEC-005**; **GQ-003** → **DEC-006**;
**GQ-004** → **DEC-007**; **GQ-005** → **DEC-008**; **GQ-006** → **DEC-009**; **GQ-007** → **DEC-010**;
**GQ-008** → **DEC-011**; **GQ-009** → **DEC-012**; **GQ-010** → **DEC-013**; **GQ-011** → **DEC-014**;
**GQ-012** → **DEC-015**; **GQ-013** → **DEC-016**; **GQ-018** → amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-02);
**GQ-024** → further amends **DEC-006, DEC-007, DEC-015, DEC-016** (2026-07-13); **GQ-025** → further amends **DEC-006,
DEC-015, DEC-016** (2026-07-20); **GQ-019** → **DEC-017** (Identity & Authentication, 2026-07-20).


## Seam map excerpt

Read [W13-R seam map](../audits/w13-r-execution-seam-map.md).
Active ticket only owns shared modules after all its functional blockers are closed.
R01 temporary reload fallback is Listing with fields retained; R03 owns the new envelope.

## Execution contract

Run /implement with this brief and [ticket](../tickets/w13-r06-integrated-regression-and-readiness.md); apply /tdd at the
approved seams.
Read C:/Users/benda/.agents/skills/implement/SKILL.md and tdd/SKILL.md plus its test/mocking references.
Use red -> green vertical slices, regular typecheck and targeted tests; report exact commands/results.
Read the refinement specification, core docs and applicable ADRs before editing.
Do not ask again for seam approval: specification Testing Decisions and user execution authorization supply it.
Report solution path, architectural decisions, deviations and each AC's evidence in Resolution.
Do not mark unverified criteria passed. Orchestrator performs independent two-axis review and atomic commit.
