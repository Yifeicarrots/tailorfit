# Auto-memory: what Claude Code remembered about TailorFit

Claude Code keeps a per-project **auto-memory**: short notes it writes itself when it learns something that isn't in the code, the git history or CLAUDE.md, such as a decision we made or a correction we gave it. The notes live on the developer's machine in `~/.claude/projects/<project>/memory/`, not in this repo. The index, `MEMORY.md`, is loaded into every new session, so the next session starts out knowing them.

This page records what was saved on Yanni's machine during the Project 3 work (Dec 13, 2026), and how it changed Claude's behavior. The notes are quoted below without their internal session IDs.

**Checked for secrets before quoting.** The memory folder was scanned with `gitleaks dir` (no leaks found) and searched for keys, tokens, passwords, connection strings and email addresses (none). The notes hold decisions and file names only.

## How CLAUDE.md and auto-memory split the work

|            | CLAUDE.md                                                          | Auto-memory                                                                  |
| ---------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Written by | Us, reviewed in PRs                                                | Claude Code, during a session                                                |
| Shared     | In git, for both partners and CI                                   | Only on the machine that wrote it                                            |
| Holds      | Lasting rules: stack, architecture, TDD, OWASP, Definition of Done | Context from a conversation: a decision and why we made it, or a correction  |
| Example    | "Every Claude Server Action goes through `guardClaudeAction`"      | "#11 demo mode was dropped; the public deploy uses the real key behind auth" |

When a memory note turns into a lasting team rule, it moves into CLAUDE.md. That's how the root `.txt` rule below became part of the protect-files hook and of CLAUDE.md's Git section.

## The index (`MEMORY.md`)

```markdown
- [Public deploy decision](public-demo-mode-decision.md) — public deploy uses real key behind auth + rate limits (#13/#14); #11 demo mode dropped
- [Root .txt logs are untouchable](root-txt-logs-untouchable.md) — never delete/commit mcp-demo.txt, run1-issue3.txt, run2-issue2.txt
```

## Note 1: the public deploy decision (type: project)

```markdown
---
name: public-demo-mode-decision
description: "TailorFit public deploy uses the real API key behind real auth + rate limits (#13/#14); the old demo-mode-only plan (#11) was dropped"
type: project
---

Decided 2026-12-13: #11 (demo mode with no API key for the public deploy) was closed as superseded. The public Vercel deploy (#14) runs with `ANTHROPIC_API_KEY` as a Vercel env var, protected by real authentication and a per-user hourly Claude-action limit (#13, Neon Auth). This replaces the 2026-12-06 decision that public = demo mode only.

**Why:** the project-3 requirements call for real auth and a real deployment; the auth + rate limit address the risk that a public URL could spend the key.

**How to apply:** #13 (PR #24) and #14 (PR #28) merged on 2026-12-13, so the old "Local only" rule is gone; CLAUDE.md's Deployment and Definition of Done rules apply. Don't propose a no-key demo mode unless the user asks for it again. The only fake Claude is the E2E one (`TAILORFIT_FAKE_CLAUDE=1`, ignored on Vercel). #10 (end-to-end demo check) is no longer blocked.
```

**Where it came from:** Yanni chose to close #11 as superseded by #13 and #14, and to hold #10 until the auth branch merged.

**How it changed:** the first version ended with "until #13 is merged and #14 updates CLAUDE.md, the 'Local only' rule still holds … #10 is on hold until 13-auth merges." In that period Claude kept the local-only rule and didn't start #10. After PR #28 merged, Claude updated the note, so a later session won't follow a rule that no longer exists. A memory note is kept current like code, not only appended to.

## Note 2: the root `.txt` logs (type: feedback)

```markdown
---
name: root-txt-logs-untouchable
description: "Never delete, modify, or commit changes to mcp-demo.txt, run1-issue3.txt, run2-issue2.txt at the TailorFit repo root"
type: feedback
---

The files `mcp-demo.txt`, `run1-issue3.txt`, and `run2-issue2.txt` at the repo root must never be deleted, edited, or included in a commit (including deletions).

**Why:** they may be the teammate's logs; the user restored them on 2026-12-13 after they showed up as unstaged deletions.

**How to apply:** stage files by explicit path, never `git add -A`/`commit -a`. If they show as modified/deleted, leave them alone (stash around `git pull --rebase` if needed) and tell the user.
```

**Where it came from:** a correction. Early in the session the three files showed up as deleted. Yanni restored them and said never to touch them.

**How it changed:** for the rest of the work, including eight PR merges, Claude staged files by explicit path and checked these files before each commit. The rule was then enforced by tools, not just remembered: the PreToolUse hook `protect-files.sh` blocks edits to them (PR #25), `.prettierignore` skips `*.txt`, and CLAUDE.md's Git section says to stage by explicit path.

## What was not saved, on purpose

- **Secrets and connection strings.** The database and Neon Auth variables live in `.env.local` and Vercel only. Claude was refused when it tried to read `.env.local`, and it never wrote any of these values to memory.
- **Facts the repo already records**, such as the merge order, the fixes or the file layout. Those are in git history, the PRs and CLAUDE.md.
- **Progress tracking.** That lives in GitHub issues (CLAUDE.md: "Track progress in GitHub issues, not in CLAUDE.md").
