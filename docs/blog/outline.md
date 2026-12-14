# Blog post outline (#23)

A pair post by Yang and Yanni, for dev.to or Medium. About 1,800–2,200 words, an 8–10 minute read, for developers curious about AI-assisted workflows.

**Working title (pick one):**

1. Two Developers, One AI: Shipping TailorFit with Claude Code
2. From Localhost to Production in a Week: What Claude Code Did, and What We Still Had to Do
3. Guardrails for an AI That Writes Resumes, and for the AI That Wrote the Code

**Thread through the whole post:** Claude Code made code fast; our work moved to decisions, guardrails and checking.

## 1. Hook (about 150 words)

- The problem: tailoring a resume for each job is slow, so people send one generic resume.
- TailorFit in one line: store experiences once; Claude picks the relevant ones and rewrites the bullets **without inventing skills or numbers**; you approve every change.
- A screenshot of `/review`: original next to rewrite, one bullet flagged.

## 2. The app in 60 seconds (about 200 words)

- The two-step pipeline: **select** (Claude call 1) → user adjusts → **rewrite** (Claude call 2) → validation → review.
- Stack: Next.js 16, Neon Postgres + Neon Auth, Vercel, Zod.
- A simple diagram: browser → Server Actions → `guardClaudeAction` (session + hourly limit) → Claude → Zod / no-invention check → screen.

## 3. Guardrails in the product (about 300 words)

- **The no-invention check** (`lib/pipeline/validate.ts`): numbers and capitalized terms in a rewrite must appear in the original. Otherwise: retry once with feedback, then keep the original and flag it.
- **Never trust the browser:** both Claude actions load the user's own data on the server. Show the before/after of `rewriteAction(input)` → `rewriteAction()` (#29), and the direct call with fake items being ignored.
- **Making a public deploy safe** with a real API key: sign-in plus 20 Claude calls per user per hour, counted in Postgres.

## 4. Guardrails in the workflow: Claude Code setup (about 500 words, the core)

| Feature              | What we did                                                                        | Evidence to link                                                          |
| -------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| CLAUDE.md + @imports | `/init`, then an interview; rules like "never edit the eval labels"                | commits `517ffa2`, `8c892fe`, log 01                                      |
| Skills               | `/tdd-issue` (Yang) and `/fix-issue` (Yanni), **each v1 → v2 after real runs**     | the changelogs; v2's "check existing work" step saved a re-implementation |
| Hooks                | protect `.env*`, ESLint on edit, tests on stop (with a skip after `[red]` commits) | #25, its 27 hook tests                                                    |
| MCP                  | Playwright for browser checks                                                      | log 11, screenshots                                                       |
| Agents               | security-reviewer; sub-agent C.L.E.A.R. reviews                                    | #25, #27 comments                                                         |
| Worktrees            | test-merging a teammate's PR against my stack before review                        | #27 review found 2 breaks before they reached `main`                      |

- **Key point:** each feature moved a rule from "Claude should remember" to "a tool enforces it". Quote a line from each of our Sprint 1 retrospectives.

## 5. TDD with an AI pair (about 300 words)

- Red, green and refactor are separate commits, so `git log` shows each test failing before its code existed.
- **The fake Claude** (`lib/fakeClaude.ts`): E2E runs the full flow with no API key; it's switched on only by `TAILORFIT_FAKE_CLAUDE=1` and ignored when `VERCEL` is set.
- PGlite: real Postgres inside unit tests, so `npm test` stays offline.
- **Honest numbers:** 196 unit tests, 6 E2E tests, coverage 100 / 96 / 100 / 100 on `lib/`. Update these before publishing.

## 6. What still needed humans (about 350 words)

- **Bugs that only running the app found:** misleading error messages, the sign-in lockout after a merge, Vercel sending the first deploy to production.
- **Coordination:** #5 built on localStorage on the same day #12 removed it; demo mode cancelled after E2E depended on it. Lesson: agree on contracts before splitting work.
- **The five-PR stack:** readable diffs, but reviews became the bottleneck.
- **Platform details no one predicts:** Vercel Secrets aren't returned to CI; Neon Auth can't trust `*.vercel.app`.

## 7. Takeaways (about 200 words)

1. Put rules in tools (hooks, CI), not in memory.
2. Make the AI plan, and approve the plan; that's where your judgment goes.
3. Check in the real browser and the real database.
4. Fake the AI in tests, never in production.
5. Agree on contracts with your partner before working in parallel.

Close with links: live app, repo, video.

## Suggested split

- **Yang:** sections 3 (auth, database, never-trust-the-browser), 5 (fake Claude, PGlite, E2E), 6 (deploy surprises)
- **Yanni:** sections 2, 4 (hooks, agents, CI, `/fix-issue`), and the `/review` screenshot
- **Together:** the hook, takeaways, title, and one editing pass, so it reads as one voice

**Timing:** draft now, but publish after production has real Claude, so the screenshots and links show the finished app.
