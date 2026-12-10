# 06: Approved inline learning images

**What to build:** An Event Manager sees the PIC learning images referenced by the Companion in context, while the UI accepts only the approved image set and never loads arbitrary model-supplied URLs or paths.

**Blocked by:** 02: Hot-reloaded approved knowledge and treatment lookup.

**Status:** implemented locally; commit and full CI pending

- [x] The Companion may emit only the agreed `[[תמונה:name]]` token form for one of the eleven approved learning-image
  assets.
- [x] The Hebrew RTL renderer parses valid tokens and places the corresponding image inline with the response.
- [x] The eleven pilot learning images use the exact `[[תמונה:name]]` token contract and each name resolves only through
  the approved manifest.
- [x] Unknown, malformed, path-like, or URL-like names render as safe text; they never trigger external network requests
  or script execution.
- [x] Image alt text is accessible and layout remains responsive on narrow screens; image rendering uses no motion.
- [x] Tests cover all approved names, malformed tokens, traversal attempts, remote URL attempts, inherited object names,
  and safe text rendering.

## Verification

- [x] Demonstrate multiple approved image tokens in order with Hebrew text preserved around them.
- [x] Verify each of the eleven manifest names resolves to its intended local build asset and unknown names remain inert text.
- [x] Verify the only image sources are fixed same-origin asset URLs; no provider-supplied URL or path is used.
- [x] Run Companion component tests, `tsc --strict`, package typecheck, and dependency-cruiser.
- [ ] Run `npm run ci` before opening staging access.

## Resolution

### Solution Path

Added an immutable token manifest for the eleven learning images in the 8.12 reference package, including
`מנעד-רגשות` → `emotions_range.png`. The renderer converts only exact allowlisted names to React `<img>` elements; all
other input remains text. The approved image files are imported as build assets and served at Vite-generated same-origin
static URLs, with no raw filesystem paths in the client.

### Architectural Decisions

- Image asset URLs come only from the fixed manifest; model output never supplies a URL, path, or HTML.
- React text rendering is used for all unapproved or malformed tokens. Missing approved files fall back to their
  accessible alt text.
- The logo is excluded; the approved set contains only the eleven learning images referenced by the 8.12 integration package.

### Deviations

- No implementation deviations. A ticket-scoped commit was not created because this session has read-only access to the
  repository's `.git` directory. `npm run ci` remains an additional staging gate and was not run as part of the requested
  local verification sequence.

### Verification

- Companion Vitest suite: 41 tests passed, including all 11 mappings, order, unsafe names, HTML-like text, and
  missing-asset fallback.
- `npx tsc --noEmit --strict`: passed.
- Production Vite build emits the approved imported assets as static build files.
- Package `npm run typecheck`: passed.
- `npm run depcruise`: zero dependency violations.
