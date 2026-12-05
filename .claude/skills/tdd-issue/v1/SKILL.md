---
name: tdd-issue
description: Work one GitHub issue end to end using this repo's strict TDD and commit conventions. Use when the user runs /tdd-issue <issue-number>.
argument-hint: <issue-number>
---

# /tdd-issue <issue-number>

Issue: $ARGUMENTS

## Workflow

1. Read the issue with `gh issue view $ARGUMENTS`. Read CLAUDE.md, docs/PRD.md, and any related plan in docs/plans/.
2. Write a short plan: the files to change, the tests to write, and the commits you expect. Wait for the user's approval before writing code.
3. For each unit of work in `lib/`:
   - **Red:** write only the failing test. Run `npm test` and confirm it fails for the expected reason. Commit `test(<scope>): [red] …`.
   - **Green:** write the minimum code to make it pass. Never edit the test. Run `npm test` and confirm it passes. Commit `feat(<scope>): [green] …`.
   - **Refactor** if needed, keeping tests green. Commit `refactor(<scope>): …`.
4. Run `npm test`, `npm run lint`, and `npm run build`. All three must pass.
5. Summarize what was done, then ask before commenting on or closing the issue.

## Rules

- Never run `npm run eval`. Never write or edit "must include" labels in eval fixtures.
- Never change the Zod schemas in `lib/types.ts` or add dependencies without asking.
- Pipeline stages receive `callClaude` by injection; persistence code receives storage functions by injection. Never import the SDK outside `lib/claude.ts` or touch `localStorage` outside `lib/storage/`.
- Never log resume content, job descriptions, or Claude responses.
- Never weaken a validation check or loosen a Zod schema to make a test pass.
