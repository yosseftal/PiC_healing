# PIC Companion 8.12 Reference Set

This directory is the immutable developer reference for Sigal's 8.12 Companion package. The knowledge snapshot is version
`2026-12-07b`; `index.html` is the matching standalone reference page. `מסמך חיבור - המלווה של PIC.md` is the companion
architecture handoff converted from the supplied connection document.

## Reference handling

- Read these files to understand the supplied 8.12 behavior, vocabulary, and content shape.
- Treat the supplied prompt instructions and treatment text as read-only. Do not polish, summarize, translate, or edit them
  in the reference bundle.
- Changes to the source material require an approved new reference version from Sigal; keep the prior version available for
  audit comparison.
- The JSON file is a static source snapshot for developers and agents. It is not a client asset, build input, fallback, or
  runtime source.

## Runtime knowledge source

The server continues to retrieve `knowledge.json` dynamically from the private Supabase Storage bucket
`companion-knowledge`, using server-held credentials and the existing 10-minute in-memory cache. Updating approved runtime
knowledge means uploading the approved object to that private bucket; the copy in this directory does not replace or seed
the runtime bundle and does not require an application redeploy.

## Source set

- `knowledge.json` — frozen version `2026-12-07b` reference snapshot.
- `index.html` — supplied standalone UI and logic reference.
- `מסמך חיבור - המלווה של PIC.md` — architecture and integration requirements from the supplied connection document.
- The original approved learning-image assets remain in the Companion static asset module; only its eleven-name allowlist
  is rendered by the application.
