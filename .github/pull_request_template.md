<!-- Title: Conventional Commit style with the issue, e.g. "feat(review): rewrite the saved selection (#7)". One branch and PR per issue, named after it (e.g. 7-review). -->

<!-- "Closes #N" only if this PR finishes the issue; otherwise "Part of #N", so the issue stays open. -->

Closes #

## What changed

-

## Checklist (Definition of Done in CLAUDE.md)

<!-- Tick each item that applies; mark the rest "n/a". -->

- [ ] `lib/` work went through `[red]` → `[green]` (→ refactor) commits
- [ ] `npm test`, `npm run test:coverage`, `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` pass locally
- [ ] A user-facing flow change has a new or updated E2E test in `e2e/`
- [ ] CI is green: checks, E2E, npm audit, Gitleaks and the Vercel preview
- [ ] Security: every Claude Server Action goes through `guardClaudeAction`; every query is user-scoped and parameterized; every row read and Server Action argument is Zod-checked; no secrets, resume text, job descriptions or Claude responses in code, logs or errors
- [ ] The no-invention check and Zod validation are not weakened; any new dependency was approved first
- [ ] The `security-reviewer` agent was run if this touches Server Actions, auth, `lib/claude.ts`, config or dependencies (link its output)
- [ ] Migrations are backward-compatible: only add tables, nullable columns or columns with defaults; never drop, rename or tighten in the PR that stops using something (drop in a later PR); never edit a merged migration
- [ ] CLAUDE.md, the README or `docs/` updated if a command, rule or setup step changed

## Verification

<!-- What you ran or clicked through, and the results. Screenshots for UI changes. -->

-

## C.L.E.A.R. review

<!-- Written by the reviewer (the partner, or a separate Claude session that didn't write the code), as a PR comment with these headings. -->

- [ ] **Context:** does the change do what the issue asks, and nothing unrelated?
- [ ] **Logic:** is it correct, including edge cases and error paths?
- [ ] **Evidence:** do tests, CI and the verification above prove it works?
- [ ] **Architecture:** does it follow CLAUDE.md (`lib/` vs `app/`, dependency injection, shared Zod contracts)?
- [ ] **Risk:** security (OWASP section in CLAUDE.md), data, deploy and merge risks
- [ ] The automated `claude[bot]` review, including inline comments, was read and each point fixed or answered
- [ ] The user's OK was given before merging (merge commit, never squash)

## AI disclosure

- **Estimated AI-generated:** \_\_%
- **Tool and model:** \_\_ (e.g. Claude Code, Claude Opus 5.5)
- **Human review applied:** <!-- what you decided, checked or changed yourself -->
