# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@docs/PRD.md

## Commands

- `npm run dev` — dev server at http://localhost:3000 (Turbopack)
- `npm run build` — production build
- `npm run typecheck` — `next typegen && tsc --noEmit` (generates route types first)
- `npm run lint` — ESLint 9 flat config
- `npm run format:check` — Prettier check (`.prettierrc.json`, `.prettierignore`); fix with `npx prettier --write <files>`. Never reformat `.claude/skills/*/v1/`, `evals/fixtures/` or the root `.txt` logs (all in `.prettierignore`)
- `npm test` — Vitest unit and integration tests; no network, no API key
- `npm run test:coverage` — the same with v8 coverage on `lib/`; thresholds in `vitest.config.ts` (lines 98, functions 99, branches 95, statements 98) fail CI on a real drop
- `npm run db:migrate` — apply `db/migrations/` over `DATABASE_URL_UNPOOLED` (loads `.env.local`); Vercel runs it before each build
- `npm run test:e2e` — Playwright E2E tests in `e2e/`. Builds and starts the app on port 3100 against the Neon `e2e` branch (`.env.e2e.local`, from `neon env pull --branch e2e --file .env.e2e.local` plus a `NEON_AUTH_COOKIE_SECRET`), never production data
- `npm run eval` — real-API eval suite. **Humans only — never run it** (denied in `.claude/settings.json`)

## Stack

- **Next.js 16.4 / React 19.3, App Router** (`app/`, no `src/`). APIs differ from older Next.js — read `node_modules/next/dist/docs/` first.
- **`cacheComponents: true`**: fetching is dynamic by default, caching is opt-in via `"use cache"`, uncached dynamic data must sit under `<Suspense>`. **`partialPrefetching: true`** is also on.
- **Tailwind CSS v4** via a Turbopack loader rule (no `postcss.config`/`tailwind.config`); tokens in `app/globals.css` under `@theme inline`. Utility classes only — no CSS modules or component library.
- **Database**: Neon Postgres via `pg` (`lib/db/client.ts`, pooled `DATABASE_URL`, `attachDatabasePool` for Vercel). Schema is plain SQL in `db/migrations/NNN_name.sql`, applied by `npm run db:migrate` over `DATABASE_URL_UNPOOLED`. `neon.ts` declares the Neon services; `neon env pull` writes the env vars. No ORM: Zod checks every row read.
- **Auth**: Neon Auth (Managed Better Auth) via `@neon/auth`, email and password. Server instance and Claude guard in `lib/auth/server.ts`, browser client in `lib/auth/client.ts`, handler at `app/api/auth/[...path]`. Env: `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (needed for `npm run build` too). Don't add Better Auth plugins or call `betterAuth()`; Neon hosts the auth server.
- **Claude**: `@anthropic-ai/sdk`, model `claude-sonnet-5-5` defined once as `CLAUDE_MODEL` in `lib/config.ts` — never hardcode it elsewhere.
- **Zod** validates every Claude JSON response.
- **Deployment**: Vercel project `kangroo/tailorfit`, production at https://tailorfit-chi.vercel.app. `.github/workflows/deploy.yml` deploys a preview for each PR (aliased to https://tailorfit-preview.vercel.app) and production on every push to `main`. Vercel builds remotely; `vercel.json` runs `npm run db:migrate` before `next build`. Production uses the Neon `production` branch, previews the `preview` branch. Setup and secrets: `docs/deploy.md`.
- **Public deploys are safe only because** every Claude call needs a signed-in user and passes the per-user hourly limit (`guardClaudeAction`; 20 selections or rewrites per user per hour, each up to 2 Claude calls with its retry, counted in Postgres `claude_calls` so the limit holds across instances). Never add a Claude path that skips it. Secrets live only in `.env.local` locally and in Vercel as Secret-type env vars; never `NEXT_PUBLIC_` anything sensitive. A new Vercel domain must be added to that Neon branch's trusted domains (`neon neon-auth domain add`) or sign-in fails.
- Pages use generated route types (e.g. `LayoutProps<"/">`) from `.next/types`. Path alias `@/*` → repo root.

## Architecture

- **Server Actions** run the pipeline. Selection and rewriting are **two separate actions** so the user can adjust the selection in between.
- **Every Server Action that calls Claude** wraps its body in `guardClaudeAction(claudeGuard, …)` (`lib/auth/`): it checks the session, then the per-user hourly limit, before any input is parsed or Claude is called. `proxy.ts` only redirects pages; it is not the security check.
- **Data access** lives in `lib/db/` only. Every query takes the signed-in user's ID and filters on it, and uses `$1` parameters, never string-built SQL. Server Actions get the user from the session (`withUser`), never from their arguments, and load the user's own data on the server instead of trusting the browser to send it.
- **Pipeline code** lives in framework-free modules under `lib/pipeline/` (`experienceSelector.ts`, `resumeRewriter.ts`, `validate.ts`, `prompts.ts`). Prompts stay in `prompts.ts`, not inline.
- **Claude access**: `lib/claude.ts` is the only module that uses the SDK. It exports `callClaude(system, prompt)` and the testable factory `createCallClaude(client)`.
- **Dependency injection**: stages receive a narrow `callClaude(system, prompt)` function, never the SDK client. Data-access functions receive a narrow `Db` (`query`, `exec`) the same way, never the `pg` pool.
- **Validation failures**:
  - Zod/JSON failure → retry the whole call once, then return an error.
  - Unknown ID (an ID in a Claude response that isn't in the input, e.g. the selector picks an item not in the library) → handled like a Zod/JSON failure: retry the whole call once, then return an error.
  - No-invention failure → retry once with feedback naming the problem. If it still fails, keep that bullet's original text, flag it, and keep the other valid rewrites.

## Conventions

- TypeScript strict, no `any`. Zod schemas are the source of truth; derive types with `z.infer`.
- The Zod schemas in `lib/types.ts` (experience, selection result, rewrite result) are shared contracts between the two teammates. Never change them without asking first.
- `camelCase` files in `lib/`, `PascalCase` React components, named exports only (except Next.js special files).
- Server Components by default; `"use client"` only on interactive leaves. Modules touching Claude import `"server-only"`. `lib/db/client.ts` imports `"server-only"`; never import it from client components.
- Never log resume content, job descriptions, or Claude responses.
- Required env vars are listed in a committed `.env.example`; never commit `.env*` or put keys in code.
- Ask before adding any dependency.
- Track progress in GitHub issues, not in CLAUDE.md.

## Claude Code tooling and CI

- **Hooks** (`.claude/settings.json`, scripts in `.claude/hooks/`, tested by `hooks.test.ts`; they need `jq`):
  - PreToolUse `protect-files.sh` blocks edits to `.env*` files and to the three root `.txt` session logs. It fails closed. Don't work around a block; ask the user.
  - PostToolUse `lint-edited-file.sh` runs ESLint on each edited file and hands errors back to fix.
  - Stop `test-on-stop.sh` runs `npm test` when a turn ends and reports failures, except right after a `test(scope): [red] …` commit.
- **Agent**: `.claude/agents/security-reviewer.md` reviews a change against the OWASP section below and reports only. Run it after changing Server Actions, `lib/claude.ts`, auth, config or dependencies, and before opening a PR.
- **Skills**: `/tdd-issue` and `/fix-issue` (`.claude/skills/`). Each `v1/` is archived unchanged; changes are recorded in its `CHANGELOG.md`.
- **MCP**: Playwright (`.mcp.json`) for browser checks of UI changes.
- **Auto-memory**: what Claude Code saved for this project is described in `docs/auto-memory.md`. Memory never holds secrets.
- **Gitleaks pre-commit**: `.githooks/pre-commit` scans staged changes. Enable once per clone with `git config core.hooksPath .githooks`.
- **CI** (`.github/workflows/`):
  - `ci.yml` on every PR and push to `main`: lint, Prettier check, typecheck, unit tests with coverage; Playwright E2E on the Neon `e2e` branch with the fake Claude; `npm audit --audit-level=high`; Gitleaks.
  - `claude-review.yml`: a Claude C.L.E.A.R. review comment when a PR opens or gets new commits.
  - `deploy.yml`: Vercel preview per PR, production on push to `main` (see Deployment above).

## Security (OWASP Top 10)

Check every change against the items that apply to TailorFit:

- **A01 Broken Access Control**: every Claude Server Action calls `guardClaudeAction` (session, then rate limit) before parsing input. `proxy.ts` redirects pages but is not a security check. Every database query is scoped to the signed-in user (`lib/db/`).
- **A02 Cryptographic Failures**: secrets (`ANTHROPIC_API_KEY`, `NEON_AUTH_*`, `DATABASE_URL`) only in `.env.local` or host env vars, never in code, logs, or the client bundle. No `NEXT_PUBLIC_` prefix on secrets.
- **A03 Injection**: Zod-validate every Server Action argument and every Claude response. Parameterized SQL only. User text goes into prompts as delimited data, never as instructions.
- **A04 Insecure Design**: the no-invention check and the per-user Claude limit are design controls. Don't bypass them.
- **A05 Security Misconfiguration**: don't disable Next.js defaults, and don't expose stack traces or Claude responses in error messages.
- **A06 Vulnerable and Outdated Components**: ask before adding a dependency; run `npm audit` when adding one.
- **A07 Identification and Authentication Failures**: Neon Auth only. Don't roll custom session or password handling.
- **A08 Software and Data Integrity Failures**: commit `package-lock.json` and Zod-check every row read from the database.
- **A09 Security Logging and Monitoring Failures**: log auth and rate-limit failures without personal data. Never log resume content, job descriptions, or Claude responses.
- **A10 Server-Side Request Forgery**: the server only calls Anthropic and Neon. Never fetch a URL supplied by a user.

## Definition of Done

A change is done only when every item that applies is true:

- **Tests**: `lib/` work went through red → green (→ refactor) commits; `npm test`, `npm run test:coverage` (thresholds met), `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` pass; a user-facing flow change has an E2E test or an updated one in `e2e/`.
- **CI green** on the PR: checks, E2E, npm audit, Gitleaks and the Vercel preview.
- **Security** (checked against the OWASP section above; run the `security-reviewer` agent for Server Actions, auth, `lib/claude.ts`, config or dependency changes):
  - Gitleaks finds no secrets (pre-commit and CI); no keys in code, logs, fixtures, docs or session logs.
  - `npm audit --audit-level=high` is clean, and any new dependency was approved first.
  - Every Claude Server Action goes through `guardClaudeAction`; no path skips the session check or the hourly limit.
  - Every database query is scoped to the signed-in user and parameterized; every row read and every Server Action argument is Zod-checked.
  - No resume content, job descriptions or Claude responses in logs or error messages.
  - The no-invention check and Zod validation are not weakened.
- **Migrations are backward-compatible.** `vercel.json` applies migrations before the build and never rolls them back, and all PRs share the Neon `preview` branch, so a migration must work with both the old and the new code: add tables, nullable columns or columns with defaults; never drop, rename or tighten in the same PR that stops using something. Remove the old column or table in a later PR, after `main` no longer reads it. Never edit a migration that has been merged; add a new one.
- **Review**: a branch and PR per issue, with a C.L.E.A.R. review comment and an AI disclosure (% AI-generated, tool, human review applied). The automated `claude[bot]` review, including its inline comments, has been read and each point fixed or answered. Then the user's OK before merging.
- **Docs**: CLAUDE.md, the README or `docs/` updated when a command, rule or setup step changes. When this Definition of Done changes, update `.github/pull_request_template.md` to match.

## Testing

- **Strict TDD** for everything in `lib/` (including `lib/db/`). Not required for UI components.
- **Red step**: write only the failing test. **Green step**: minimum implementation; never modify the test. Then refactor if needed.
- Unit tests are colocated (`foo.test.ts` beside `foo.ts`) and mock `callClaude`. Database tests run against an in-process Postgres (PGlite, `migratedTestDb()` in `lib/db/testDb.ts`) with the real migrations, so `npm test` needs no network.
- `vitest.setup.ts` mocks `server-only` once for all tests; don't mock it in individual test files.
- **E2E** (`e2e/*.spec.ts`): each test signs up its own fictional `@example.com` user, so tests never share data. Assert inside `page.getByRole("main")`: Next.js keeps the previous page's hidden `<main>` after a client navigation. Claude's answers come from `lib/fakeClaude.ts`: `playwright.config.ts` always sets `TAILORFIT_FAKE_CLAUDE=1`, so E2E never calls the real API. The switch is ignored when `VERCEL` is set; never set it in a Vercel environment.
- Evals live in `evals/` and are excluded from the Vitest config. Fixtures are JSON in `evals/fixtures/`; each run's scores are saved to `evals/results/` with the date. Evals run manually, never in CI.
- Claude may draft fictional resumes and job descriptions for fixtures, but **never writes or edits the "must include" labels** — the two team members label them independently.
- Never weaken a validation check, loosen a Zod schema, or edit a fixture to make a test or eval pass.

## Git

- Conventional Commits with scopes: `feat(selector):`, `fix(rewriter):`, `docs:`, `chore:`, plus custom `eval:`.
- TDD steps are separate commits, marked after the colon:
  `test(rewriter): [red] …` → `feat(rewriter): [green] …` → `refactor(rewriter): …`.
  A failing suite on a feature branch after a red commit is expected — don't add hooks that block it. `main` only receives merged PRs with green CI.
- **One branch and PR per issue** (named after it, e.g. `12-database`); no direct commits to `main`. Each PR gets a C.L.E.A.R. review and an AI disclosure (see Definition of Done). Merge only after the user's OK.
- **Merge with a merge commit. Never squash.**
- Bring a shared branch up to date by merging `main` into it, not by rebasing. Never rebase or force-push commits the other person may have pulled. `git pull --rebase` is fine only for your own unpushed commits.
- Stage files by explicit path, never `git add -A`, so the root `.txt` session logs and local files stay out of commits.
