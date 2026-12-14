# Two Developers, One AI: Shipping TailorFit with Claude Code

_Draft for #23, expanded from [`outline.md`](outline.md). By Yang Zhang and Yanni Zhao. Before publishing: choose the title (the outline lists three), add the two screenshots marked **[IMAGE]**, add the video link, and do one editing pass together so it reads in one voice._

---

## A resume for every job

Every job description asks for something slightly different. One wants "data pipelines", the next "ETL", and a third cares only about the teamwork project from two summers ago. If you have more experiences than fit on one page, the right selection changes with every application. Tailoring by hand is slow, so most people send the same generic resume everywhere and get fewer callbacks.

We built **TailorFit** to fix that. You store your experiences and projects once. For each application you paste in the job description, and Claude picks the most relevant items and rewrites their bullet points to match the role, **without inventing skills, employers or numbers**. You approve every change.

**[IMAGE]** The `/review` screen: each original bullet next to its rewrite, with one bullet flagged because the rewrite tried to add something that wasn't in the original.

This post covers what we built in two sprints. It's also about what changed in how we worked once an AI was writing most of the code. The short version: Claude Code made the code fast, so our work moved to decisions, guardrails and checking.

## The app in 60 seconds

TailorFit is a two-step pipeline with a person in the middle:

1. **Select** (Claude call 1): Claude reads your library and the job description and returns the IDs of the best-fit items, with a reason for each.
2. **You adjust**: remove an item, add one back; manual picks are labeled "Added by you".
3. **Rewrite** (Claude call 2): only the selected items go to Claude, which returns a rewrite for every bullet.
4. **Validate, then review**: every response is checked before you see it, and you accept or edit each bullet.

The stack is Next.js 16 with the App Router and Server Actions, Neon Postgres and Neon Auth, Zod for every boundary, and Vercel for hosting. A request flows like this:

```mermaid
flowchart LR
  B["Browser"] -->|Server Action| G["guardClaudeAction<br/>session + hourly limit"]
  G --> C["Claude"]
  C --> V["Zod + no-invention check"]
  V --> B
  G --> D[("Neon Postgres")]
```

Selection and rewriting are deliberately **two separate actions**, so you can change the selection between them. Neither step is a black box.

## Guardrails in the product

**The no-invention check.** A resume tool that makes up a skill is worse than none, because you'd have to defend it in an interview. `lib/pipeline/validate.ts` checks each rewrite against its original: every number and every capitalized term (a skill, a tool, an employer) in the rewrite must already appear in the original. If a rewrite fails, Claude gets one retry with feedback naming the problem. If it fails again, we keep the original bullet, flag it on the review screen, and keep the other valid rewrites. Zod failures and unknown IDs get the same single retry, then a plain error.

**Never trust the browser.** Our first rewrite action took the items to rewrite as an argument. That meant a modified browser could send made-up items, or someone else's. In #29 the signature changed to take nothing at all:

```ts
// before
export async function rewriteAction(input: unknown): Promise<RewriteOutcome>;
// after (#29)
export async function rewriteAction(): Promise<RewriteOutcome>;
```

The action now loads the signed-in user's saved selection and library from Postgres itself, and every query in `lib/db/` is scoped to that user's ID with parameterized SQL.

**A public deploy with a real API key.** A public URL that calls Claude could be used to spend our key. Every Claude action goes through `guardClaudeAction`: it checks the session first, then a limit of **20 Claude actions per user per hour**, and only then parses the input. The counts live in Postgres (`claude_calls`), so the limit holds across Vercel's server instances. Input size is capped as well: 20,000 characters for a job description and 100,000 for a library, so one request can't send an unbounded prompt.

## Guardrails in the workflow: our Claude Code setup

The product guardrails only work if the code keeps them. That's what our Claude Code setup was for. Looking back, every piece did the same thing: it moved a rule out of "Claude should remember this" and into "a tool enforces it".

| Feature       | What we did                                                                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CLAUDE.md** | Generated with `/init` (`517ffa2`), refined through an interview (`8c892fe`), and pulls in the PRD with `@docs/PRD.md`. Rules like "Claude never writes or edits the eval's must-include labels" and an OWASP Top 10 section. |
| **Skills**    | `/tdd-issue` (Yang) and `/fix-issue` (Yanni). Each was rewritten from v1 to v2 after real runs, with a changelog.                                                                                                             |
| **Hooks**     | PreToolUse blocks edits to `.env*` files and shared logs. PostToolUse runs ESLint on each edited file. Stop runs the tests when Claude finishes, except right after a `[red]` commit.                                         |
| **MCP**       | The Playwright MCP, so Claude could click through the app and take screenshots.                                                                                                                                               |
| **Agents**    | A read-only `security-reviewer` sub-agent, plus C.L.E.A.R. reviews from a separate Claude session on each PR.                                                                                                                 |
| **Worktrees** | Parallel branches in separate folders, for building and for test-merging each other's PRs.                                                                                                                                    |
| **CI**        | Lint, Prettier, types, unit tests with coverage, Playwright E2E, `npm audit`, Gitleaks, a Claude PR review and Vercel deploys.                                                                                                |

**Skills: v1 is a guess, v2 is a lesson.** We both kept v1 small on purpose and let real runs show what was missing. Both v1s had the same blind spot: they assumed the issue was new. Yanni's first two runs were pointed at issues that were already done. In Yang's run 1, 8 of 9 checklist items already existed, and Claude only noticed because it happened to read the git log. Both v2s added a "check what already exists" step. As Yang wrote in the Sprint 1 retrospective, "The v1 → v2 iteration was the most valuable part." Yanni's retrospective said the same thing from the other side: "my workflow is now written down once and improved over time, instead of living in my prompts."

**Hooks: instructions aren't guarantees.** CLAUDE.md said never to touch `.env` files, and Claude followed it, but a rule Claude follows isn't the same as a rule it can't break. So we added a PreToolUse hook that blocks the edit. Then we had a separate reviewer agent try to get around it. It found four ways: uppercase file names, `..` in the path, a wildcard, and a newline in the path. Each one became a failing test, then a fix. AI reviewing AI caught real bugs.

**Reviews in worktrees.** Before approving each other's PRs, we test-merged them with our own branches in separate worktrees and ran the checks. That's how Yang found that the CI PR's E2E job and coverage gate would break once the database stack merged, before either reached `main`.

**Auto-memory for the small things.** Claude Code also keeps its own memory for each project. Ours held two notes: why the public deploy uses the real key behind sign-in (and not the demo mode we had planned), and that three log files at the repo root must never be touched. The second note later became a hook, which is the same pattern again. See [`docs/auto-memory.md`](../auto-memory.md).

## TDD with an AI pair

CLAUDE.md requires strict TDD for everything in `lib/`, and the red and green steps are **separate commits**: `test(rewriter): [red] …`, then `feat(rewriter): [green] …`, then an optional refactor. That makes the git log a record that each test failed before its code existed. By the end of Sprint 2 the history had 72 `[red]` commits, each followed by its `[green]`, across the selector, the rewriter, storage, the database layer, auth, the eval harness and the hooks.

It also kept us honest when a test passed straight away. While building the selector, six tests passed as soon as they were written, because earlier steps already covered them. We committed them labeled "(already passing)" instead of faking a failure. The red step checks that a test actually tests something; it isn't a ritual.

Two choices made the tests fast and offline:

- **PGlite**: the database tests run against real Postgres compiled to WebAssembly, in-process, with our real migrations. `npm test` needs no network and no API key.
- **A fake Claude for E2E only**: `lib/fakeClaude.ts` returns fixed selector and rewriter responses. It's switched on only by `TAILORFIT_FAKE_CLAUDE=1`, which the Playwright config sets, and it's ignored whenever `VERCEL` is set, so a deploy can never use it. E2E runs the whole flow (sign up, load the sample library, select, adjust, rewrite, accept) in CI with no API key and no cost.

The numbers at the end of Sprint 2: **235 unit and integration tests, 6 Playwright E2E tests, and coverage on `lib/` of 100% lines, 96.56% branches, 100% functions and 100% statements.** CI fails if coverage drops below the thresholds.

## What still needed humans

**Bugs that only running the app found.** Every unit test passed in each of these cases:

- A wrong password showed "Couldn't reach the sign-in service", which looks like a network problem.
- After one merge, every user would have been stuck on "Please sign in".
- The preview deploy job failed with no message at all. Printing Vercel's output showed the deploy had worked, and the workflow was only reading the URL from the wrong JSON field.

**Coordination.** Our worst problems came from working in parallel without agreeing on contracts first. Yanni built the job screen (#5) on browser storage the same day Yang replaced browser storage with Postgres (#12). Yang's E2E plan relied on a demo mode (#11) that we then cancelled. Each fix took real work and a long PR explanation. Two CI pipelines got written in parallel and had to be merged into one by hand.

**A five-PR stack.** Stacking auth → database → review → E2E → deploy kept each diff readable, but every fix near the bottom had to be merged upward through the others, and nothing could merge until the first PR was reviewed. Reviews became the bottleneck.

**Platform details no one predicts.** Vercel sends a project's first deploy to production. Vercel's Secret-type variables are never returned to a CI runner, so the build has to run remotely. Neon Auth only accepts sign-ins from trusted domains, and the only wildcard that matches Vercel's preview URLs, `*.vercel.app`, would trust every site on Vercel. So previews share one stable alias instead.

**Reading the review.** Our Claude PR review posts its comments a few minutes after CI starts. Twice we merged a green PR before reading its inline comments, and one said "fix before merge". Now our Definition of Done says the automated review has to be read and answered first.

## Takeaways

1. **Put rules in tools, not in memory.** Hooks, CI and a Definition of Done enforce what CLAUDE.md can only ask for.
2. **Make the AI plan, and approve the plan.** That's where your judgment goes: which auth, where to deploy, what to fake.
3. **Check in the real browser and the real database.** Unit tests prove the parts work; only the running app proves the product does.
4. **Fake the AI in tests, never in production.** And make the fake impossible to turn on in a deploy.
5. **Agree on contracts with your partner before working in parallel.** An AI makes each of you faster, which makes diverging faster too.

**Links:** live app at https://tailorfit-chi.vercel.app · code at https://github.com/Yifeicarrots/tailorfit · video: **[TODO]**
