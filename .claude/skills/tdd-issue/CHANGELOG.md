# tdd-issue changelog

## Runs

| Run | Version | Task | Session log | Result |
|---|---|---|---|---|
| 1 | v1 | #6 rewriter Server Action | [08-tdd-issue-run1.txt](../../../docs/session-logs/08-tdd-issue-run1.txt) | Issue finished, but exposed the gaps that became v2 (below). |
| 2 | v2 | #4 selector eval harness (new work) | [09-selector-eval-harness.txt](../../../docs/session-logs/09-selector-eval-harness.txt) | Step 2 found no earlier work, so all 6 items were planned. 24 tests across 3 `lib/eval/` modules in 5 red → green cycles, plus 1 refactor (2 skipped, with reasons). The runner was committed as glue, with no `[red]`/`[green]`. The checklist→commit summary was posted on the issue. |
| 3 | v2 | #6 rewriter close-out (mostly done) | [10-rewriter-closeout.txt](../../../docs/session-logs/10-rewriter-closeout.txt) | Step 2 marked 8 of 9 items done, each with its commits, and planned only the missing no-logging test. 1 commit, then the issue was closed with a checklist→commit table. Run 1 had found the same existing work only by luck. |

## Candidates for v3 (found in runs 2 and 3, not yet applied)

| Seen in | Problem | Possible change |
|---|---|---|
| Before run 2 | The plan was to create a new selector issue, but `git fetch` showed the teammate had already finished it (#3, closed) on `origin/main`. Local `main` was 28 commits behind, so step 2's `git log` would have missed it. | Step 1: run `git fetch` and stop if `main` is behind `origin/main`. Check whether the issue is already closed. |
| Run 2 | Two red steps failed with `X is not a function` because a new export was missing from an existing file. v2 says only an assertion failure counts there, but getting one would mean adding a stub in the red step, which breaks "write only the failing test". | Say that a missing export in an existing file is an acceptable red, or say exactly when a stub is allowed. |
| Runs 2 and 3 | Tests that pass on the first run had no defined handling. Claude borrowed the #3 convention (`test(scope): … (already passing)`, no green commit), and in run 3 added a temporary probe to prove the tests could fail. | Add the convention to step 4, including the probe-then-revert check. |
| Run 2 | Eval fixtures needed a runtime-only check (are they unlabeled, not invalid?), done with a throwaway test that was then deleted. | Allow throwaway checks, but require deleting them and mentioning them in the summary. |
| Runs 1–3 | UI glue in `app/` was checked only by `npm run build`. No run opened the app. | For issues with UI, check the screen in the browser with the Playwright MCP (`.mcp.json`) and save screenshots. |

## v2 (current: `SKILL.md`)

Changed after run 1 on issue #6, in `04e3ecd`. Session log: [08-tdd-issue-run1.txt](../../../docs/session-logs/08-tdd-issue-run1.txt).

| Problem in run 1 | v2 change |
|---|---|
| v1 assumed the issue was new. 8 of #6's 9 checklist items were already done in earlier commits, and Claude only noticed because it happened to read the git log. | New step 2, **Check what already exists**: look at git log and existing tests, mark each checklist item done or remaining, and plan only what remains. |
| The Server Action belongs in `app/`, which doesn't need TDD, but v1 only described the `lib/` TDD loop. Claude had to decide on its own how to handle and commit it. | Step 3 sorts each file into `lib/` logic or `app/` glue. New step 5 says how to write and commit glue code. |
| Claude skipped the refactor step, and v1 didn't say whether skipping was allowed or should be reported. | Skipping is allowed but must be stated with a reason in the summary. No empty commits. |
| v1 didn't require the summary to map each checklist item to a commit, which made it hard to confirm the issue was done. | Step 7 summary lists each checklist item with the commit that covers it. |
| The session log was never mentioned, and Claude can't export a session itself. | Step 7 reminds the user to run `/export` and gives the file name pattern. |
| Run 1's main risk, that Server Actions accept untrusted input from direct POSTs, wasn't covered. Claude handled it only after reading the Next.js docs on its own initiative. | New rule: validate Server Action input with Zod in a tested `lib/` function and return errors instead of throwing. New rule: read `node_modules/next/dist/docs/` before writing Next.js code. |
| "Confirm it fails" was vague. A test that fails only because its module is missing proves little once the file exists. | The red step names the expected failure reason. |
| Pushing wasn't covered. | Step 7 asks before pushing and requires `git pull --rebase` first. |

## v1 (`v1/SKILL.md`)

First version, committed in `eb0f47f`. Five steps (read → plan → red/green/refactor → verify → summarize) plus the CLAUDE.md rules. It deliberately left out edge cases so real runs could show which ones mattered.
