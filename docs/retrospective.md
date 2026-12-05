# Retrospective: Extending Claude Code with a Skill and an MCP Server

**Yang Zhang · TailorFit · December 2026**

For this assignment I built a custom skill, `/tdd-issue`, that takes one GitHub issue from start to finish under our strict TDD rules, and I connected the Playwright MCP server so Claude Code can drive the app in a real browser. The evidence is in `.claude/skills/tdd-issue/` (v1, v2 and `CHANGELOG.md`), `docs/mcp-setup.md`, `docs/screenshots/`, and session logs 08–11.

## How the custom skill changed my workflow

Before the skill, every issue began with a long prompt restating the red → green → refactor commit format, the checklist, and the summary I wanted. Claude generally followed CLAUDE.md, but the order of steps and the final report varied between sessions. `/tdd-issue <number>` replaced this with one command and a fixed sequence: read the issue, check existing work, plan, wait for approval, build the `lib/` code test-first, add any `app/` glue, verify, and ask before commenting, closing or pushing.

Three things became easier:

- **Starting an issue.** One line replaced a paragraph of instructions, and every plan arrived split into `lib/` logic (strict TDD) and `app/` glue, so it was quick to approve.
- **Proving an issue is done.** Claude maps every checklist item to its commit. In runs 2 and 3 that table became the GitHub issue comment, so closing #6 took a single approval.
- **Keeping the history honest.** Run 2 (#4, the eval harness) produced five red → green cycles and 24 tests, one commit per step, and every skipped refactor came with a reason.

The v1 → v2 iteration was the most valuable part. I kept v1 small on purpose and let a real run show what was missing. Run 1, on #6, exposed three gaps:

- **v1 assumed every issue was new.** Eight of #6's nine items were already done, and Claude only noticed because it happened to read the git log.
- **v1 relied on Claude's judgment for Server Actions.** Claude treated their input as untrusted on its own, after reading the Next.js docs, but nothing required it. v2 makes it a rule.
- **v1 was silent on glue code and refactors.** It didn't cover `app/` code or whether skipping a refactor was allowed.

v2 added a "check what already exists" step and closed the other gaps. The difference was clearest in run 3, on the same issue: v2 marked the eight finished items as done, each with its commits, and planned only the missing no-logging test, which took one commit instead of a re-implementation.

Gaps remain, recorded as v3 candidates in the changelog. The most important surfaced before run 2: Claude was about to create an issue for the experience selector, noticed #3 was already closed, ran `git fetch`, and found my teammate had finished it on `origin/main`, 28 commits ahead of my local copy. The skill's existing-work check only looks at local history, so v3 should begin with `git fetch`. Also, v2's rule on why a red test must fail doesn't cover a missing export in an existing file, which happened twice in run 2.

## What the MCP integration enabled

Before the MCP, browser checks were improvised. For #7, during an earlier assignment on this repo (log 04), Claude set up `playwright-core` in a temporary scratchpad and wrote a one-off script that clicked through `/review`. It caught a real problem, but it only happened because Claude thought of it, and the script was never committed. With the Playwright MCP, browser control is a built-in tool configured in a committed `.mcp.json`, available in every session for both of us, with screenshots as evidence (log 11).

This made three new kinds of checks routine:

- **UI and storage together.** After saving a library item, Claude compared the JSON in `localStorage` against `experienceSchema` and confirmed that edits keep item and bullet IDs, which the selector and rewriter depend on. Neither a unit test nor a manual click-through sees both.
- **Problems no test covers.** Library error messages stay visible after the fields are fixed, until Save is clicked again, and at phone width the dev-tools button covers content. None of our 146 unit tests catch these.
- **Framework behavior, not false bugs.** Navigating back from `/library` left two `<main>` elements on the page. Claude checked the bundled Next.js docs instead of reporting a bug: with `cacheComponents` on, Next.js 16 keeps up to three visited routes hidden in the DOM.

The limits: these checks run once inside a conversation and nothing re-runs them, and the review screen still uses sample data, so the real selector and rewriter were never exercised in the browser.

## What I'd build next

- **`/tdd-issue` v3.** Start with `git fetch` and stop if `main` is behind; define how to commit tests that pass on the first run, including run 3's "add a probe, watch it fail, revert" check; and add a Playwright check for issues that touch a screen, joining the skill and the MCP into one workflow.
- **A PreToolUse hook for shared contracts.** Block edits to `lib/types.ts` and the `mustInclude` labels. CLAUDE.md already forbids both, but a hook enforces it instead of relying on memory.
- **A reviewer sub-agent for the no-invention rule.** With fresh context, separate from the agent that wrote the code, it would look for invented skills or numbers that `validate.ts` misses.
- **Real Playwright tests.** A committed suite would let the UI checks re-run. It needs `@playwright/test`, so I'd agree on that dependency with my teammate first.

Overall, the skill made our process repeatable and the MCP extended Claude's checks into the running app. The next step is moving rules Claude must remember into tools that enforce them.
