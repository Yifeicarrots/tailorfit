---
name: fix-issue
description: Implement a TailorFit GitHub issue end to end with strict TDD. Use when the user runs /fix-issue with an issue number.
---

# Implement GitHub issue $ARGUMENTS

## Steps
1. Read the issue with `gh issue view $ARGUMENTS` and list its acceptance criteria as a checklist.
2. Explore: find related code with Glob and Grep, and read the relevant parts of CLAUDE.md and @docs/PRD.md.
3. Plan: propose the files to change and one test per acceptance criterion. Wait for my approval before writing code.
4. For each criterion, in order:
   - Red: write a failing test, run it, confirm it fails, commit with `test:`.
   - Green: write the minimum code to pass, run the tests, commit with `feat:`.
   - Refactor if useful, keep tests green, commit with `refactor:`.
5. Verify: `npm test`, `npm run lint`, and `npm run build` all pass.
6. Report what changed, list the commits, and say what is not done.

## Constraints
- Unit tests never call the real Claude API; use the mocked client.
- Only change files this issue needs.
- Never push, close the issue, or edit its checklist without asking me.