# Sprint 2: Production (Project 3)

**Dec 7 – 13, 2026 · Yang Zhang and Yanni Zhao**

> **How this was written.** Written on Dec 13 at the end of the sprint, from the GitHub issues (#12–#23 and the carried-over #4, #5, #7, #9, #10, #11), pull requests #24–#32, the git history and both partners' reflections (`docs/reflections/`). Every claim links to one of those sources. The git history has commits for this sprint on one day only, Dec 13: no commits are dated Dec 7–12.

## Planning

**Goal:** turn the Sprint 1 local app into a production app, as Project 3 requires: real accounts, a database, a public Vercel deploy, CI with security gates and an AI review, and the Claude Code workflow features (hooks, agents, auto-memory, a Definition of Done). Finish the flow that Sprint 1 left disconnected (#5, #7).

**Backlog.** Yang filed #12–#23 on Dec 13, each with acceptance criteria as a checklist, and the two of us split them (owners are the issue assignees):

| Issue                                                 | Owner         | Scope                                                     |
| ----------------------------------------------------- | ------------- | --------------------------------------------------------- |
| #12 Database (Postgres)                               | Yang          | Per-user library, job description and selection in Neon   |
| #13 Authentication                                    | Yang          | Neon Auth, guarded Claude actions, hourly limit           |
| #14 Vercel deploy                                     | Yang          | Preview per PR, production on merge                       |
| #16 E2E with Playwright                               | Yang          | Main flow in CI                                           |
| #15 CI: lint, Prettier, types, tests, 70% coverage    | Yanni         | GitHub Actions                                            |
| #17 Security gates                                    | Yanni         | Gitleaks, npm audit, SAST, security agent                 |
| #18 AI PR review                                      | Yanni         | `claude-code-action` with C.L.E.A.R.                      |
| #19 Claude Code hooks                                 | Yanni         | PreToolUse, PostToolUse, Stop                             |
| #20 Agents                                            | Yanni         | security-reviewer, test-writer                            |
| #21 CLAUDE.md: OWASP, Definition of Done, auto-memory | Yanni         | Rules and memory                                          |
| #22 Pair process                                      | Both          | Sprints, standups, branch-per-issue PRs, worktrees        |
| #23 Final deliverables                                | Both          | Blog post, video, reflections, showcase form              |
| Carried over: #5 job screen, #7 review screen         | Yanni, Yang   | Connect the flow end to end                               |
| Carried over: #9 sample library, #10 demo check       | Yang, unowned | Demo readiness                                            |
| Carried over: #4 eval harness                         | unowned       | Needs both partners' independent `mustInclude` labels     |
| #11 demo mode                                         | Yanni         | Closed on Dec 13 as superseded by real auth (#13) and #14 |

**How we worked (action items from the [Sprint 1 retrospective](sprint-1.md#action-items--sprint-2)):** one branch and PR per issue, a C.L.E.A.R. review and an AI disclosure on every PR, async standups in `docs/standups/`, and parallel work in git worktrees.

## What was delivered

| Item                     | Status on Dec 13               | Evidence                                                                                                                                                                                   |
| ------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| #13 Authentication       | ✅ merged                      | PR #24: Neon Auth sign-in, `guardClaudeAction`, 20 Claude actions per user per hour; follow-ups for input size limits (`f3ee9f3` → `7cd8f86`)                                              |
| #12 Database             | ✅ merged                      | PR #26: Postgres storage, migrations, rate limits in `claude_calls`; 11 red → green pairs, 7 of them on `lib/db/` tested with PGlite                                                       |
| #5 Job and selection     | ✅ merged                      | Built on `main` (`183495a`, `b113e2a`), then moved onto the database in PR #26; size limit restored with `802efca` → `96c46d2`                                                             |
| #7 Review screen         | ✅ merged                      | PR #29: the rewrite runs on the saved selection loaded on the server                                                                                                                       |
| #19, #20 Hooks and agent | ✅ merged (partly; see issues) | PR #25: three hooks with 27 tests, the `security-reviewer` agent and a Gitleaks pre-commit hook                                                                                            |
| #15, #16, #17, #18 CI    | ✅ merged                      | PR #27 (with #30's E2E tests combined into it): lint, typecheck, coverage, 6 Playwright E2E tests, npm audit, Gitleaks, Claude review                                                      |
| #14 Deploy               | ✅ merged, smoke check open    | PR #28: preview per PR, production on push to `main` at https://tailorfit-chi.vercel.app. The preview step failed until `20a535c` printed Vercel's output and `dbb532b` fixed the URL path |
| #22 Process docs         | ✅ merged                      | PR #31: Sprint 1 write-up, standup template; this document                                                                                                                                 |
| #23 Reflections, blog    | ⚠️ in progress                 | Both reflections in `docs/reflections/`; blog outline (PR #31) and draft in `docs/blog/`; video and showcase form not done                                                                 |
| README diagram           | ✅ merged                      | PR #32                                                                                                                                                                                     |
| #21 Definition of Done   | ✅ in the final PR             | CLAUDE.md Definition of Done with security criteria; `docs/auto-memory.md`                                                                                                                 |
| #4 eval, #10 demo check  | ❌ not done                    | The eval still needs the labels; the story-by-story demo walkthrough hasn't been run                                                                                                       |

**By the numbers (Sprint 2):**

- **Commits:** 76 by Yang and 60 by Yanni, all dated Dec 13 (`git log --remotes --no-merges`, with `.mailmap`), not counting merge commits or the final PR. 29 `[red]` and 30 `[green]` commits.
- **Pull requests:** 9 opened (#24–#32). 8 merged with merge commits; #30 closed after its E2E tests were combined into #27.
- **Tests:** 235 unit and integration tests (up from 149) and 6 E2E tests. Coverage on `lib/`: 100% lines, 96.56% branches.
- **CI on `main`:** CI and Deploy both green after the last merge (`4413c94`).

## Retrospective

Taken from our reflections and the PR reviews. Sources are linked.

### What went well

- **Plans before code.** Claude planned every issue and waited for approval before writing code, which is where we made the real choices: Neon Auth, deploying from GitHub Actions, public previews, a test-only fake Claude ([Yang's reflection](../reflections/yang.md), "What worked").
- **Running the real app found what unit tests didn't:** misleading error messages and a sign-in lockout after a merge ([Yang's reflection](../reflections/yang.md)). On Yanni's side, a separate reviewer agent found four ways around the protect-files hook, each fixed with a red → green pair ([Yanni's reflection](../reflections/yanni.md), "Rules versus enforcement"; PR #25).
- **Worktrees made parallel work and reviews possible.** Yanni built the tooling (PR #25) and the CI pipeline (PR #27) side by side in two worktrees. Yang test-merged those PRs with the auth and database stack in separate worktrees and found that the E2E job and the coverage gate would break before anything reached `main` (both reflections; PR #27 review).
- **CI caught a deploy bug the first time it could run.** Once the secrets were added, the preview job failed with no message. Printing Vercel's output showed the deploy had worked and only the URL path was wrong (`20a535c`, `dbb532b`).
- **The rules ended up in tools.** Protected files, lint on edit, tests on stop, Gitleaks and the audit run automatically now instead of relying on memory (PR #25, PR #27).

### What didn't go well

- **We worked in parallel without agreeing on the contracts first.** #5 was built on browser storage the same day #12 replaced it with Postgres. Yang's E2E plan depended on demo mode (#11), which was then cancelled. Each needed rework and long PR explanations (Yang's reflection, "What was hard"; PR #26 merge, `0009a5f`).
- **Two CI pipelines.** #27 and #30 both added a CI workflow and E2E tests; they had to be combined by hand (PR #27, `ad3af94`).
- **A five-PR stack.** #24 → #26 → #29 → #30 → #28 kept diffs readable, but every fix near the bottom had to be merged upward, and nothing could merge until the first PR was reviewed (Yang's reflection).
- **Secrets came last.** The E2E and deploy checks couldn't pass until the six repo secrets were added late on Dec 13, so two PRs waited on them (PR #27, PR #28).
- **AI review comments were missed.** `claude[bot]` posts its review a few minutes after CI starts. #28 and #32 were merged without reading its inline comments, including a "fix before merge" on #32 about a screenshot that shows a local path (PR #28, PR #32 reviews).
- **Standups weren't kept during the sprint.** Only Yang's Dec 13 entry was written on the day; the others are reconstructed from git history and say so (`docs/standups/`).

### Action items

| Action                                                                                                       | Where            |
| ------------------------------------------------------------------------------------------------------------ | ---------------- |
| Agree on shared contracts (function signatures, storage, demo mode) before splitting work                    | #22, CLAUDE.md   |
| Smaller PRs merged as they're ready instead of a stack                                                       | #22              |
| Read the `claude[bot]` review, including inline comments, before merging; it's in the Definition of Done now | CLAUDE.md        |
| Follow up on the #28 review: production waits for CI, schema-only `preview` branch, a lock in `migrate()`    | new issue        |
| Re-render or crop the #32 screenshot that shows a local path                                                 | #23              |
| Add a SAST tool to CI and a test-writer agent; run Prettier in the PostToolUse hook                          | #17, #20, #19    |
| Production smoke check with the real Claude key on Vercel                                                    | #14              |
| Label the eval fixtures and run the eval; walk through every user story                                      | #4, #10          |
| Write standups on the day                                                                                    | `docs/standups/` |
