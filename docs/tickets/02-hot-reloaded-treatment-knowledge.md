# 02: Hot-reloaded approved knowledge and treatment lookup

**What to build:** An Event Manager can ask about an approved treatment and receive its complete source text. The Companion refreshes knowledge from private Storage after a short cache period, so approved content updates do not require a code redeployment.

**Blocked by:** 01: Authenticated Companion chat with owner isolation.

**Status:** in-progress — loader and treatment lookup are implemented; live private-bucket verification remains.

- [x] `knowledge.json` is loaded directly from the private `companion-knowledge` Supabase Storage bucket; the bucket is not public and the bundle is not committed to Git.
- [x] Only the server-side knowledge loader uses the service-role key, and only to read the bundle; caller-owned conversation data remains caller-JWT/RLS scoped.
- [x] The parsed knowledge index is cached for no more than 10 minutes and refreshes from Storage after expiry without an application code redeployment.
- [x] The `get_treatment(name)` tool normalizes Hebrew/English names, checks approved aliases, and applies bounded fuzzy matching for partial or slightly misspelled names.
- [x] A confident exact, alias, or fuzzy match returns the exact full approved source text; a missing match returns a safe no-match and an unresolved ambiguous match asks one brief clarification question.
- [x] Matching never synthesizes, edits, truncates, or substitutes treatment text; the returned content is byte-for-byte/text-for-text from the approved knowledge entry.
- [x] When the Safe Container supplies a validated active treatment name, the matching full treatment text is retrieved and included automatically as model context; it does not change Player or treatment state.
- [x] The model cannot substitute a generated treatment protocol when the approved bundle has no match.
- [x] Unit/integration tests cover cache reuse, expiry and reload, exact/alias/partial/typo matches, ambiguity, no match, full-text fidelity, and private-bucket request headers without exposing the key.

## Verification

- [ ] Upload a changed test bundle to a private local/staging bucket and verify the new text is visible after cache expiry without rebuilding or redeploying the web application.
- [ ] Confirm ordinary authenticated and anonymous clients cannot download the bundle (the migration creates a private bucket with no object policies; verify after applying in staging).
- [x] Confirm `get_treatment(name)` returns complete fixture text verbatim for exact, alias, and confident fuzzy matches; verify a short Hebrew alias such as "קרקוע" resolves to the approved grounding treatment.
- [x] Verify low-confidence or multiple close matches produce one short clarification rather than guessed content.
- [ ] Run full strict typecheck and `npm run ci` (Companion server/API strict check, default workspace typecheck, focused tests, build, and dependency-cruiser passed; repo-wide strict/CI commands have Windows/baseline blockers noted in Ticket 01).
