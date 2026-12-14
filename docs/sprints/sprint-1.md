# Sprint 1: Core pipeline and screens

**Nov 22 – Dec 6, 2026 · Yang Zhang and Yanni Zhao**

> **How this was written.** We didn't keep sprint notes or standups during Sprint 1. This document was reconstructed on Dec 13 from the git history, GitHub issues #1–#11, the session logs in `docs/session-logs/`, and the two retrospectives we wrote at the time (`docs/retrospective.md`, `docs/hw5/retrospective.md`). It records only what those sources show. Standups start in Sprint 2 (`docs/standups/`).

## Planning

**Goal:** build the TailorFit core from the [PRD](../PRD.md): an experience library, the two Claude calls (select, then rewrite) with validation, and the screens to review their output. Use Claude Code's workflow throughout: CLAUDE.md, explore → plan → implement → commit, and strict TDD.

**Backlog.** Issues #1–#7 were created on Nov 23 with checklists as acceptance criteria:

| Issue                                                         | Owner      | Scope                             |
| ------------------------------------------------------------- | ---------- | --------------------------------- |
| #1 Setup: storage, demo sign-in, `callClaude`, shared schemas | Yanni      | Foundation both partners build on |
| #2 Experience library                                         | Yanni      | Story 1                           |
| #3 Experience selector                                        | Yanni      | Claude call 1                     |
| #4 Selector eval harness                                      | unassigned | PRD success measure (90% recall)  |
| #5 Job description and selection screen                       | Yanni      | Stories 2–4                       |
| #6 Resume rewriter                                            | Yang       | Claude call 2, no-invention check |
| #7 Bullet comparison screen                                   | Yang       | Stories 6–7                       |

**How we split it:** Yanni took the foundation, the library and the selector. Yang took the rewriter and the comparison screen. The Zod schemas in `lib/types.ts` were the contract between the two halves, and CLAUDE.md says neither of us changes them without asking.

## What was delivered

| Issue                       | Status on Dec 6               | Evidence                                                                                                                                                       |
| --------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1 Setup                    | ✅ closed Nov 23              | logs 02–03; shared schemas 5e02221 → 7b4814d, `callClaude` bc06fd4 → 4a70bab                                                                                   |
| #2 Library                  | ✅ closed Nov 23              | log 07; 5 TDD cycles, screen 22d8ba0                                                                                                                           |
| #3 Selector                 | ✅ closed Nov 23              | log 08 (`08-experience-selector`); Server Action e5c6fdd                                                                                                       |
| #6 Rewriter                 | ✅ closed Dec 5               | logs 05, 08 (`08-tdd-issue-run1`), 10; four red → green cycles                                                                                                 |
| #4 Eval harness             | ⚠️ code done, never run       | 5 TDD cycles, 24 tests (402a7fa…d0eefd6, log 09). Fixtures still need both partners' independent `mustInclude` labels, so the 90% recall target is unmeasured. |
| #7 Comparison screen        | ⚠️ screen done, not connected | reducer and screen (log 04) used sample data until the rewriter's Server Action was connected                                                                  |
| #5 Job and selection screen | ❌ not started                | carried into Sprint 2                                                                                                                                          |

**Claude Code work in the same period** (the course's two Claude Code assignments):

- **CLAUDE.md** generated with `/init` (517ffa2), then refined through an interview (8c892fe, log 01).
- **Custom skills, each iterated v1 → v2 after real runs:**
  - Yang's `/tdd-issue`: runs on #6 and #4, changelog in `.claude/skills/tdd-issue/CHANGELOG.md`
  - Yanni's `/fix-issue`: runs on #3, #2 and #8, `docs/hw5/`
- **Playwright MCP** configured in `.mcp.json` and used by both partners (log 11, `docs/hw5/mcp-demo.txt`).
- **#8 (library date format)** was filed on Dec 6 and built the same day by Yanni with `/fix-issue` v2: five red → green commits, 149 tests passing.

**By the numbers (Nov 22 – Dec 6):**

- **Commits:** 72 by Yang and 98 by Yanni (`git shortlog`, with `.mailmap`).
- **Unit tests:** 149 at sprint end.
- **Pull requests:** none. All work went straight to `main`, which CLAUDE.md allowed at the time.

**Filed for the next sprint on Dec 6:** #8 (done the same day), #9 sample library, #10 end-to-end demo check, #11 demo mode.

## Retrospective

Taken from what each of us wrote at the time. Sources are linked; nothing here is new opinion.

### What went well

- **TDD gave an honest history.** Every `lib/` step is its own red → green → refactor commit, so `git log` shows each test failing before its code existed (README, Part 3).
- **The skills made our process repeatable.** Both partners found that one command replaced re-explaining the workflow every session, and that the v1 → v2 changes came from real runs rather than guesses (both retrospectives, section 1).
- **Browser checks found what unit tests can't.** The MCP caught UI and storage problems that none of the unit tests covered (Yang's retrospective, "What the MCP integration enabled"; Yanni's, section 2).

### What didn't go well

- **An out-of-sync `package-lock.json` slowed both of us all sprint.** `npm ci` failed and every install needed a workaround (Yang's reflection, "What I'd do differently"; Yanni's retrospective, section 1).
- **Working straight on `main` without fetching first** meant a local copy was once 28 commits behind without noticing (Yang's retrospective, v3 candidates).
- **Starting work before its dependency was merged cost extra work.** Building #7 on a provisional type before #1's shared types landed took an extra TDD cycle to undo (Yang's reflection).
- **Some rules lived only in our heads or in CLAUDE.md**, such as running tests before committing and not editing shared contracts or eval labels. Both of us listed hooks and a reviewer agent as the next step (both retrospectives, "What I'd build next").
- **The flow never ran end to end:** #5 wasn't started, #7 used sample data, and the eval was never run.

### Action items → Sprint 2

| Action                                                                                  | Where              |
| --------------------------------------------------------------------------------------- | ------------------ |
| One branch and PR per issue, reviewed with C.L.E.A.R.; no more direct commits to `main` | #22                |
| Fetch before starting work; merge `main` into feature branches early                    | #22 (stacked PRs)  |
| Hooks for tests and protected files; reviewer and security agents                       | #19, #20           |
| Finish the flow end to end: #5, connect #7                                              | #5, #7             |
| Real accounts, a database and a public deploy, as Project 3 requires                    | #13, #12, #14      |
| CI with lint, types, tests, E2E, an audit and AI review                                 | #15, #16, #17, #18 |
| Keep async standups (3+ per partner per sprint)                                         | `docs/standups/`   |
