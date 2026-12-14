# Sprint 2 standups

Sprint 2: Project 3 work (#12–#23). Format: [`TEMPLATE.md`](TEMPLATE.md). Newest entry first; entries are dated the day they're written.

<!-- Add new entries below this line. -->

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
