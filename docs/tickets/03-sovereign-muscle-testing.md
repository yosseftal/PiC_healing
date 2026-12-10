# 03: Sovereign guided PIC muscle-testing flow

**What to build:** The Companion actively guides an Event Manager through approved PIC muscle-testing
instructions, NEMAR cause inquiry, and treatment selection in Atomic Focus. It supports the test without
choosing the result or making the flow a gate.

**Blocked by:** 02: Hot-reloaded approved knowledge and treatment lookup.

**Status:** implementation complete; persistence gate pending.

- [x] Safety/prompt instructions permit guidance through approved muscle-testing steps, PIC cause inquiry,
  and treatment selection; they do not treat all such guidance as prohibited diagnosis.
- [x] The Companion does not make a clinical diagnosis, invent a protocol, interpret or choose a test result,
  claim treatment success, or write canonical PIC records.
- [x] Each prompt turn guides at most one Atomic Focus step and asks at most one test question.
- [x] A short hidden reminder is appended only to the transient in-memory model payload during dispatch,
  asking for one Atomic Focus step, one question, and an echo of the Companion's phrasing.
- [x] The reminder is excluded from the original user message, UI state, draft, logs, stream events, and every
  database row; only the unmodified Event Manager text is persisted.
- [x] Every initial dispatch and network/provider retry reconstructs and re-injects the reminder into a fresh
  transient model payload; retries never retrieve it from or write it to storage.
- [x] The Event Manager supplies the result and can correct it through the app-owned surface; the Companion
  cannot override that choice.
- [x] A negative answer, a wish to stop, or a wish to skip does not dead-end the conversation or gate the
  app's `[Finish Anyway]` path.
- [x] Hebrew responses use the natural domain terms "בהטמעה" and "הסתיים בהצלחה מלאה" where those concepts arise.
- [x] Prompt behavior tests cover permitted guidance, clinical-diagnosis refusal boundary, no fabricated or
  missing content, one-question Atomic Focus, corrected answers, and stop/skip/Finish Anyway sovereignty.

## Verification

- [x] Demonstrate an approved muscle-test flow from question to Event Manager-reported answer to an optional
  next step using a mock provider.
- [x] Demonstrate that the Event Manager can correct an answer and end or skip the flow after either a yes or no response.
- [x] Inspect stored messages to confirm the hidden reminder was neither displayed nor persisted.
- [x] Force provider failure/retry and tool follow-up dispatches; assert reminder reinjection and absence from
  responses, logs, and persisted rows.
- [x] Run strict server/API typecheck, Companion Vitest suite, focused lint, and workspace dependency-cruiser gate.
- [ ] Run the repository `npm run ci` wrapper. Its POSIX `sh` entrypoint is unavailable in this Windows
  environment; scoped gates above passed.

## Resolution

### Solution path

- AC-01, AC-02: the stable system prompt explicitly allows approved PIC testing, cause inquiry, and
  treatment selection. It forbids medical diagnosis, invented protocols, interpreting or choosing test
  results, success claims, and canonical PIC writes.
- AC-03, AC-09: the prompt enforces one Atomic Focus step and one test question per response, and retains the
  requested Hebrew vocabulary.
- AC-04 through AC-06: the server clones provider turns and appends the hidden reminder only at dispatch.
  Each tool round and one transient provider/network retry starts from the unmodified turn list and receives
  a fresh reminder. User text is persisted unchanged; the reminder is absent from API replies and
  category-only logs.
- AC-07, AC-08: the prompt accepts Event Manager corrections as conversational truth, leaves PIC records
  authoritative in the app, and respects negative results, stop/skip choices, and `[Finish Anyway]` without
  adding a gate.
- AC-10: prompt tests and mock-provider endpoint tests cover the permitted guidance boundary,
  correction/stop/skip path, transient retry, tool dispatch reinjection, and persistence isolation.

### Architectural decisions

- The transient reminder is not part of the shared protocol, prompt builder output, client draft, or
  persistence payload. It exists only in a fresh model request copy.
- Provider retries are limited to one additional attempt; explicit provider 4xx errors are not retried. Tool
  follow-up calls receive a fresh transient copy as well.
- No PIC engine, Player, NEMAR, rating, or session-completion API is called or changed by this ticket.

### Verification and deviations

- Companion server suite: 11 tests passed. Strict TypeScript with `--strict --noUncheckedIndexedAccess`,
  package typecheck, targeted ESLint, and `npm run depcruise --workspaces --if-present` passed.
- One Vitest invocation hit a Windows sandbox temp-file rename `EPERM`; the unchanged serial rerun passed.
- Streaming and idempotent client retry remain Ticket 05 scope; there are no stream events in this implementation yet.
- No commit was created because the shared checkout contains untracked Ticket 01/02 Companion files and
  `.git` is read-only in this environment; staging the server files would bundle earlier ticket work.
