## What changed in how I build

Before this project, I wrote code first and tested at the end. With Claude Code I worked the other way: explore, plan, write a failing test, then implement. Exploring paid off on the experience library. Before changing anything, Claude Code read our storage module and found that a single invalid saved item made the whole library load as empty, so the next save would wipe the user's data. Working code-first, I would have built the screen on top of that bug.

TDD also changed what I think a test is for. While building the experience selector, six tests passed the moment they were written, because earlier steps already covered them. We labeled them honestly instead of faking a failure. That taught me the red step is a check that the test actually tests something, not a ritual to perform.

## Rules versus enforcement

CLAUDE.md, built from `/init` plus an interview and importing our PRD, became the project's memory, and it visibly shaped behavior. When a Vitest install hit a dependency conflict, Claude Code refused to use `--force` and asked me instead, because CLAUDE.md said to ask before changing dependencies.

My biggest insight, though, was that instructions are not guarantees. An `ask` rule in `settings.json` paused Claude's own commits for my approval, and a PreToolUse hook blocks edits to `.env` files. When a separate reviewer agent tested that hook, it found four ways around it: uppercase file names, `..` in the path, a wildcard, and a newline. The writer agent fixed each one with a red-green pair. AI reviewing AI caught real bugs, but the reviewer also guessed the wrong meaning of C.L.E.A.R. until I checked our course slides. The final human review is not optional.

## Context and coordination

Running `/clear` between tasks kept each session focused, and writing notes and plans into `docs/` meant `/compact` never lost anything important: Claude Code simply re-read the plan file. I also learned that `claude --continue` is a terminal command, after typing it inside a session by mistake.

Coordinating with my partner was harder than managing context. A Status section in CLAUDE.md that we both edited caused a merge conflict, so we moved progress tracking to GitHub issues. Committing straight to `main` early on saved time, but on the last day our branches overlapped: two CI pipelines, and Postgres storage replacing my per-user browser storage. Git worktrees let me build the tooling and the CI pipeline side by side in two sessions, yet planning a branch per issue from the start would have avoided the cleanup.

## What I'd do differently

I would settle the scope before setting anything up. We planned Supabase accounts, dropped them to save time, then added Neon Auth near the end. I would also be more careful with secrets under deadline pressure. I clicked Deploy before real sign-in was merged and pasted a database URL into a chat while rushing, and both had to be cleaned up afterward. Claude Code made me much faster, but the moments that mattered most were the ones where a rule, a test, or a reviewer stopped me.
