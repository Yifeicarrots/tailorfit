# Reflection: Taking TailorFit to Production

**Yang Zhang · Project 3 · December 2026**

In Sprint 1, TailorFit was a local-only app with a demo sign-in and browser storage. My part of Project 3 was turning it into something you could actually deploy: real accounts with Neon Auth (#13), a Postgres database (#12), Vercel deploys (#14), and Playwright E2E tests (#16). I also finished the review screen (#7) and the sample library (#9). Claude Code wrote most of the code, roughly 95% by our AI disclosures. My job was to decide, approve, and check.

## What worked

**Plans before code.** My `/tdd-issue` skill made Claude plan every issue and wait for my approval before writing red → green commits. The approval step is where I made the real choices:

- Neon Auth with email and password
- deploying from GitHub Actions instead of Vercel's Git integration
- making previews public
- writing a test-only fake Claude after demo mode was cancelled

Every decision left a record in an issue or PR.

**Checking in a real browser and the real database.** Unit tests passed in every case below; running the app found the bugs:

- **Wrong error messages:** a wrong password showed "Couldn't reach the sign-in service", and any Claude failure on `/job` showed "Couldn't reach the server". Both looked like network problems.
- **A lockout after merging my partner's work:** every user would have been stuck on "Please sign in".
- **Bugs in my own test scripts**, such as a loop that kept clicking a disabled button.

Querying Neon after each check showed whether users' data really stayed separate.

**Worktrees for reviews.** To review my partner's CI and hooks PRs, I test-merged them with my branches in separate worktrees and ran their checks. That showed the E2E job and the coverage gate would break once my stack merged, before anything reached `main`. I also corrected a mistake in my own posted review.

## What was hard

**Working in parallel without agreeing on the contracts first.** My partner built the job screen (#5) on localStorage on the same day I removed localStorage for the database. Later, my E2E plan relied on my partner's demo mode (#11), which was then cancelled, so I wrote a test-only fake Claude instead. Each time, the fix took real work and a long explanation in the PR. Agreeing on function signatures and big decisions before starting would have saved hours.

**A five-PR stack.** Stacking #24 → #26 → #29 → #30 → #28 kept each diff readable, but every change near the bottom meant merging upward through all of them, and none could merge until the first was reviewed. Smaller PRs merged sooner would have been easier on both of us.

**Platform surprises.** Vercel sends a project's first deploy to production, and doesn't return Secret-type variables to CI runners. None of this showed up until I tried it.

## What I'd do differently

I'd write standups from day one. Our Sprint 1 write-up had to be reconstructed from git history, and it says so. I'd also ask for review after each PR instead of opening six and waiting. The biggest lesson is that Claude Code made writing code fast, so my time went into the decisions, the checking, and the coordination. That part deserved more planning than I gave it at the start.
