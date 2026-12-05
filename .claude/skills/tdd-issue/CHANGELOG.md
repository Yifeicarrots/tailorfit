# tdd-issue changelog

## v2 (current: `SKILL.md`)

Changed after run 1 on issue #6. Session log: [08-tdd-issue-run1.txt](../../../docs/session-logs/08-tdd-issue-run1.txt).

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

First version, committed in `0fe74f0`. Five steps (read → plan → red/green/refactor → verify → summarize) plus the CLAUDE.md rules. It deliberately left out edge cases so real runs could show which ones mattered.
