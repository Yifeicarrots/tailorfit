# HW5 Retrospective: Extending Claude Code for TailorFit

I built `/fix-issue`, a Claude Code skill that implements a TailorFit GitHub issue end to end with strict TDD, and connected the Playwright MCP server so Claude Code can check the app in a real browser.

## 1. How the skill changed my workflow

Before, I re-explained the same workflow every session: read the issue, explore, plan, write a failing test, make it pass, then run tests, lint, and build. Now one command starts all of it, with my constraints built in (no real Claude API calls in tests, only touch needed files, never push or close an issue without asking).

The v1 runs taught me the most. Runs 1 and 2 hit issues #3 and #2, which were already done, and the skill stopped and asked me instead of rewriting working code. That was sensible, but nothing in v1 actually told it to do that. The same runs also failed on setup: `node_modules` was missing and `npm ci` failed on an out-of-sync lock file. So v2 adds three steps: check the issue's state first, install dependencies automatically, and verify UI changes in a browser with Playwright.

Run 3 used v2 on issue #8 (showing library dates as "Jun 2025 – Aug 2025"). It met all three acceptance criteria with five clean red/green commits, and all 149 tests, lint, and the build passed. The biggest change is that my workflow is now written down once and improved over time, instead of living in my prompts.

## 2. What MCP enabled

Before Playwright, Claude Code could only verify behavior with unit tests. In HW4 it reported that it never tried the sign-in flow in a browser, so I had to check it myself. With Playwright, it can open the app, click, type, reload, and take screenshots. For the demo, it walked through the sign-in and library flows with a screenshot at each step.

The real payoff came inside the skill. In run 3, after the tests passed, it checked the library page in a browser to confirm the new date format, then opened the Edit form and confirmed the stored values hadn't changed. A unit test of the formatting function would never catch that second check.

## 3. What I would build next

- **A pre-commit hook** running tests and lint, so verification doesn't depend on the skill remembering to do it.
- **A reviewer sub-agent** that checks finished work against the PRD and acceptance criteria before I push.
- **An `/eval` skill** that runs our selector evaluation harness and compares results with the last run.
