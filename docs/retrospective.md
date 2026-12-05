# Retrospective: Extending Claude Code with a Skill and an MCP Server

Yang Zhang · TailorFit · December 2026

For this assignment I built a custom skill, `/tdd-issue`, that works one GitHub issue end to end using our strict TDD rules. I also connected the Playwright MCP server so Claude Code can drive the app in a real browser. The evidence is in `.claude/skills/tdd-issue/` (v1, v2 and `CHANGELOG.md`), `docs/mcp-setup.md`, `docs/screenshots/`, and session logs 08–11.

## How the custom skill changed my workflow

Before the skill, every issue started with a long prompt. I had to restate the red → green → refactor commit format, remind Claude to read the issue's checklist, and ask for a summary at the end. Claude usually followed CLAUDE.md, but the order of steps and the shape of the final report changed from session to session. `/tdd-issue <number>` turned that into one command with a fixed sequence: read, check existing work, plan, wait for approval, TDD the `lib/` code, add any `app/` glue, verify, then ask before commenting, closing or pushing.

**What became easier:**

- **Starting an issue.** One line replaced a paragraph of instructions, and the plan always arrived in the same format, sorted into `lib/` logic (strict TDD) and `app/` glue (no TDD), so it was quick to review and approve.
- **Proving an issue is done.** Step 7 makes Claude map every checklist item to the commit that covers it. In runs 2 and 3, that table went straight into the GitHub issue comment, so closing #6 took one approval instead of me reading through the history.
- **Keeping the history honest.** Run 2 (#4, the eval harness) produced 5 red → green cycles and 24 tests, each step its own commit. When a refactor was skipped, the summary said so and why, instead of leaving it unclear.

**The v1 → v2 iteration was the most useful part.** I deliberately kept v1 small and let a real run show what was missing. Run 1, on #6, exposed several gaps:

- v1 assumed every issue was new. 8 of #6's 9 items were already done, and Claude only noticed because it happened to read the git log.
- v1 had no rule for Server Actions, even though they accept untrusted input from direct POSTs.
- v1 didn't say how to handle glue code in `app/`, or whether skipping a refactor was allowed.

v2 added a "check what already exists" step and fixed the rest. The difference showed up clearly in run 3. On the same issue, v2 marked the 8 finished items as done on purpose, each with its commits, and planned only the missing no-logging test. That came to one commit instead of a re-implementation.

The skill still has gaps, listed as v3 candidates in the changelog. The biggest one happened before run 2 started. I was about to create a new issue for the experience selector, but `git fetch` showed my teammate had already finished it on `origin/main`, 28 commits ahead of my local copy. The skill's existing-work check only looks at local history, so it would have missed this. v3 should start with `git fetch`. A smaller gap: v2's rule about why a red test must fail doesn't cover a missing export in a file that already exists, which came up twice in run 2.

## What the MCP integration enabled

Before Playwright, Claude's only check on UI work was `npm run build`, which shows the screens compile but not that they work. Checking behavior meant I clicked through the app myself and described what I saw. With the Playwright MCP, Claude could act like a user and report back, with screenshots as evidence (session log 11).

What it could do that wasn't possible before:

- **Check the UI and storage in one step.** After saving a library item, Claude read `localStorage` and compared the JSON with `experienceSchema`. It also confirmed that editing an item keeps its item and bullet IDs, which the selector and rewriter depend on. A unit test can't see the browser, and a manual click-through can't easily see the stored JSON.
- **Find problems no test covers.** Library error messages stay visible after you fix the fields, until you click Save again. At phone width, the dev-tools button covers content. Neither shows up in the 146 unit tests.
- **Learn how the framework behaves.** Navigating back from `/library` left two `<main>` elements in the page. Claude looked it up in the bundled Next.js docs rather than reporting a bug. With `cacheComponents` on, Next.js 16 keeps up to 3 visited routes in the DOM, hidden, and the docs name this exact Playwright error.

The limits matter too. These checks run once, inside a conversation, and nothing re-runs them. The review screen still uses sample data, so the browser never exercised the real selector and rewriter.

## What I'd build next

1. **`/tdd-issue` v3.** Add the candidates from the changelog: start with `git fetch` and stop if `main` is behind; define how to commit tests that pass on the first run, including the "add a probe, see it fail, revert" check from run 3; and add a Playwright check for any issue that touches a screen. That last change links the skill and the MCP into one workflow.
2. **A `PreToolUse` hook that protects shared contracts.** Block edits to `lib/types.ts` and to the `mustInclude` labels in `evals/fixtures/`. CLAUDE.md already forbids both, but a hook enforces it instead of relying on Claude to remember. It must not block `[red]` commits, which CLAUDE.md expects to fail.
3. **A reviewer sub-agent for the no-invention rule.** It would read each rewrite with fresh context, separate from the agent that wrote the code, and look for invented skills or numbers the heuristic in `validate.ts` misses.
4. **Real Playwright tests.** Turn the MCP walkthrough into a committed test suite so the UI checks re-run. That needs `@playwright/test` as a dependency, so I'd ask my teammate first.
