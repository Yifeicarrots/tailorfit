# Sprint 2 standups

Sprint 2: Project 3 work (#12–#23). Format: [`TEMPLATE.md`](TEMPLATE.md). Newest entry first; entries are dated the day they're written.

<!-- Add new entries below this line. -->

### 2026-12-14 (evening) · Yang Zhang

_A second entry today, written at the end of the day: the deadline is close, so the last round of work is recorded on the day it happened instead of tomorrow._

**Done since last standup**

- Merged with C.L.E.A.R. reviews: #35 (standup), #36 (PR template), #37 (MIT license and thumbnail), #38 (README links to the video, blog and slides)
- Ran `security-reviewer` on PR #29 and saved its report there; closed #20, #17, #19, #10, and #4 and #34 as not planned
- Added `ANTHROPIC_API_KEY` to Vercel production; a real-Claude smoke test passed on https://tailorfit-chi.vercel.app; closed #14
- Uploaded the video (https://youtu.be/OL-RVeauECM), made the slides and submitted the showcase form (#23)

**Next**

- Close #22 and #23 once the remaining items below are in

**Blocked / need from partner**

- @Yanni: save the finished dev.to post (title, draft note, [IMAGE], video link) and add your 2nd and 3rd Sprint 2 standups

### 2026-12-14 · Yang Zhang

**Done since last standup**

- #16 fake Claude merged through #27 (#30 folded in). Set the 3 `E2E_*` repo secrets; #27's E2E job now passes
- My PRs, reviewed and merged by Yanni: #24 → #26 → #29 → #31 → #28 → #32. Set `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID`; the token is tested against the `tailorfit` project
- Trusted https://tailorfit-beryl.vercel.app in Neon Auth (production branch) so sign-up works there
- Recorded video Part 2 and joined it after Yanni's Part 1 (9:54 total); made the showcase thumbnail (#23)

**Today**

- Upload the video and share the link for the blog and showcase form (#23); close finished issues with evidence (#14, #22)

**Blocked / need from partner**

- @Yanni: `ANTHROPIC_API_KEY` on Vercel production. Claude buttons fail on tailorfit-chi, the URL in the blog. Or we agree on tailorfit-beryl as the official URL
- @Yanni: finish the dev.to post (title, draft note, [IMAGE], video link)

### 2026-12-13 · Yang Zhang

**Done since last standup** (first standup of Sprint 2)

- Closed #9 (sample library). Filed #12–#23 for Project 3 and split them with Yanni
- PRs open: #24 auth (#13), #26 database + merged #5 screens (#12), #29 review screen (#7), #30 E2E tests (#16), #28 Vercel deploy (#14), #31 Sprint 1 doc + standups (#22)
- Production is live at https://tailorfit-chi.vercel.app; previews at tailorfit-preview.vercel.app

**Today**

- Test-only fake Claude so the full E2E flow runs in CI (#16, since #11 is closed)
- Respond to review comments

**Blocked / need from partner**

- @Yanni: reviews in order #24 → #26 → #29 → #30 → #28 (and #31 any time)
- @Yanni: repo admin for me, or add 6 secrets: VERCEL_TOKEN / VERCEL_ORG_ID / VERCEL_PROJECT_ID and E2E_DATABASE_URL / E2E_DATABASE_URL_UNPOOLED / E2E_NEON_AUTH_BASE_URL
- @Yanni: ANTHROPIC_API_KEY on Vercel (Production + Preview) for the real-Claude smoke check

### 2026-12-13 · Yanni Zhao

_Reconstructed from git history on Dec 13._ Not written as a standup on the day: it lists only that day's commits by Yanni (author date, `.mailmap` names). Git doesn't record plans or blockers. The rest of Sprint 2 (Dec 7–12) has no commits, so there are no other entries to reconstruct.

**Done that day**

- #5 job and selection screen: plan, storage and selection edits in red → green pairs (`a2b664f` → `1134cc8`, `8e572ee` → `20d74d3`), the `/job` screen, `/review` connected to the rewriter, home link (`183495a`, `b113e2a`, `e85f69b`)
- Tooling, PR #25: hooks that protect `.env*` and the root logs, ESLint on edit and tests on stop (`85bbcf9`, `90416ec`, `c1a652b`), the `security-reviewer` agent (`2be6e8a`), Gitleaks pre-commit (`44f5958`), and hook-bypass fixes found in review (`ca336a2`, `1b87bbd`, `f1c741c`, `4ee287d`)
- CI, PR #27: typecheck, Prettier config, coverage and E2E scripts (`25c9e92`, `ebfd7d7`, `7eb2014`, `c18baa8`), the CI pipeline and Claude PR review (`4b599de`, `0aa30bc`)
- PR #24 follow-ups: per-user keys, input size limits, guard test, `@neon/env` removed, PRD and CLAUDE.md updates (`414b55b`, `7cd8f86`, `6d6e5fa`, `c3c9d7a`, `61af930`, `ba08f84`)
- Merges in the agreed order, #24 → #26 → #29 → #25 → #31 → #27 → #28 → #32, with fixes along the way: size limits on the database-backed selection (`802efca` → `96c46d2`), the coverage exclusion (`c9831b3`), the Vercel preview step (`20a535c`, `dbb532b`)
- Individual reflection (`cad4c68`)

**Next** (from later commits): this sprint's final PR (Prettier format, Definition of Done, auto-memory, Sprint 2 doc, blog draft)

**Blocked:** not recorded in git
