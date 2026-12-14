---
name: fix-issue
description: Implement a TailorFit GitHub issue end to end with strict TDD. Use when the user runs /fix-issue with an issue number.
---

# Implement GitHub issue $ARGUMENTS

## Steps

1. Read the issue with `gh issue view $ARGUMENTS` and list its acceptance criteria as a checklist.
   - Check for existing work first: if the issue is closed, or `git log --oneline --grep "#$ARGUMENTS"` shows the work is already on `main`, report what exists (state, closing comment, related commits and files) and stop. Ignore matches for longer numbers, e.g. `#20` when the issue is `#2`.
2. Setup: if `node_modules` is missing, run `npm ci`. If that fails because `package-lock.json` is out of sync with `package.json`, run `npm install` and tell me the lock file changed.
3. Explore: find related code with Glob and Grep, and read the relevant parts of CLAUDE.md and @docs/PRD.md.
4. Plan: propose the files to change and one test per acceptance criterion. Wait for my approval before writing code.
5. For each criterion, in order:
   - Red: write a failing test, run it, confirm it fails, commit with `test:`.
   - Green: write the minimum code to pass, run the tests, commit with `feat:`.
   - Refactor if useful, keep tests green, commit with `refactor:`.
6. Verify: `npm test`, `npm run lint`, and `npm run build` all pass.
7. UI check: if the issue changes the UI, start `npm run dev` (or reuse one already running on localhost:3000), then use the Playwright MCP to walk through the new behavior. Take a screenshot at each step, report anything broken, and stop the dev server if you started it.
8. Report what changed, list the commits, and say what is not done.

## Constraints

- Unit tests never call the real Claude API; use the mocked client.
- Only change files this issue needs.
- Never push, close the issue, or edit its checklist without asking me.
