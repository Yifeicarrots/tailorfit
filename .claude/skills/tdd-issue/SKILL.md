---
name: tdd-issue
description: Work one GitHub issue end to end using this repo's strict TDD and commit conventions. Use when the user runs /tdd-issue <issue-number>.
argument-hint: <issue-number>
---

# /tdd-issue <issue-number>

Issue: $ARGUMENTS

Version 2. See CHANGELOG.md in this folder for what changed from v1 and why.

## Workflow

1. **Read.** Run `gh issue view $ARGUMENTS`. Read CLAUDE.md, docs/PRD.md, and any related plan in docs/plans/.
2. **Check what already exists.** Before planning, look for earlier work on this issue:
   - `git log --oneline -- <paths named in the issue>` and `git log --oneline --grep "<scope>"`
   - the existing tests (`grep -n "it(\|describe(" <test files>`) and the code they cover
   - Mark each checklist item in the issue as **done** (name the commit or test that covers it) or **remaining**. Plan only the remaining items.
3. **Plan.** Write a short plan: the remaining items, the files to change, the tests to write, and the commits you expect. Sort each file into one of two kinds:
   - **`lib/` logic**: strict TDD (step 4).
   - **Framework glue in `app/`** (pages, Server Actions, components): no TDD required. Keep it thin and put any logic worth testing in `lib/` first.

   Wait for the user's approval before writing code.

4. **TDD each unit of work in `lib/`:**
   - **Red:** write only the failing test. Run `npm test` and confirm it fails for the expected reason (a missing module counts only for a new file; otherwise the assertion must fail). Commit `test(<scope>): [red] …`.
   - **Green:** write the minimum code to make it pass. Never edit the test. Run `npm test` and confirm it passes. Commit `feat(<scope>): [green] …`.
   - **Refactor** if needed, keeping tests green. Commit `refactor(<scope>): …`. If you skip it, say so and give a one-line reason in the summary. Never make an empty commit.
5. **Glue code in `app/`:** write it after the `lib/` units it calls, and commit it on its own as `feat(<scope>): …` (no `[red]`/`[green]` marker).
6. **Verify.** Run `npm test`, `npm run lint`, and `npm run build`. All three must pass. Report the test count.
7. **Wrap up.**
   - Summarize: each checklist item with the commit that covers it, and any skipped refactor with its reason.
   - Ask before commenting on or closing the issue, and before pushing (`git pull --rebase` first).
   - Remind the user to save the session log: run `/export` and save it as `docs/session-logs/NN-<short-slug>.txt`, with NN being the next number in that folder. You cannot export the session yourself.

## Rules

- Never run `npm run eval`. Never write or edit "must include" labels in eval fixtures.
- Never change the Zod schemas in `lib/types.ts` or add dependencies without asking. New schemas go in the module that uses them.
- Pipeline stages receive `callClaude` by injection; persistence code receives storage functions by injection. Never import the SDK outside `lib/claude.ts` or touch `localStorage` outside `lib/storage/`.
- **Server Actions are public endpoints.** They can be called by a direct POST, so treat their arguments as `unknown`: validate them with Zod in a `lib/` function (tested) before calling Claude, and return `{ ok: false, error }` instead of throwing. Error messages must not contain resume content.
- Never log resume content, job descriptions, or Claude responses.
- Never weaken a validation check or loosen a Zod schema to make a test pass.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code; this Next.js version differs from older ones.
