# Deploying TailorFit

|             | Production                       | Preview                                          |
| ----------- | -------------------------------- | ------------------------------------------------ |
| URL         | https://tailorfit-chi.vercel.app | https://tailorfit-preview.vercel.app (latest PR) |
| Deployed by | push to `main`                   | every PR (opened, updated, reopened)             |
| Neon branch | `production`                     | `preview` (a copy of `production`, no expiry)    |
| Vercel env  | Production                       | Preview                                          |

## How a deploy works

`.github/workflows/deploy.yml` runs the Vercel CLI (pinned version) on GitHub Actions:

1. `vercel deploy --yes` (`--prod` on `main`) uploads the source. **Vercel builds it remotely** rather than on the runner, because the database and auth values are Vercel Secrets and `vercel pull` never returns those.
2. The build command in `vercel.json` is `npm run db:migrate && npm run build`. Migrations reach that environment's Neon branch first. A local `npm run build` never migrates.
3. For a PR, the deploy is aliased to `tailorfit-preview.vercel.app` and its URL is commented on the PR.

PRs from forks don't get repository secrets, so they skip the deploy.

## Why previews share one URL

Neon Auth only accepts sign-ins from trusted domains, and Vercel's per-deploy preview URLs can't be matched safely: the only wildcard that fits them, `https://*.vercel.app`, would trust every site on Vercel. So each PR's preview takes over one stable alias that is trusted on the `preview` branch. Only the latest preview has a working sign-in.

## Environment variables (Vercel, Secret type)

| Name                                    | Production                 | Preview                 |
| --------------------------------------- | -------------------------- | ----------------------- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon `production`          | Neon `preview`          |
| `NEON_AUTH_BASE_URL`                    | Neon `production` Auth URL | Neon `preview` Auth URL |
| `NEON_AUTH_COOKIE_SECRET`               | its own random value       | its own random value    |
| `ANTHROPIC_API_KEY`                     | set by a person            | set by a person         |

Values come from `neon env pull` (`--branch preview --file .env.preview.local` for previews) and are piped into `vercel env add <name> <env> --sensitive`, so they never appear in a terminal or log. Make a new cookie secret with `openssl rand -base64 32`.

## One-time setup (already done unless noted)

1. `vercel link --project tailorfit`. The Git connection is **not** used: deploys come only from the workflow.
2. `neon branch create --name preview --parent production` (no `--expires-at`, so `neon.ts`'s 7-day TTL doesn't apply).
3. Trusted domains:
   `neon neon-auth domain add https://tailorfit-chi.vercel.app --branch production`
   `neon neon-auth domain add https://tailorfit-preview.vercel.app --branch preview`
4. Deployment Protection: Vercel Authentication is **off**, so reviewers and graders can open previews. They still need a TailorFit account, and every Claude call is rate-limited.
5. **To do:** `ANTHROPIC_API_KEY` in Production and Preview (`vercel env add ANTHROPIC_API_KEY production --sensitive`).
6. **To do (repo admin):** repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. The IDs are in `.vercel/project.json`, and the token comes from https://vercel.com/account/tokens.

## Rolling back

`vercel rollback <deployment-url>` serves an earlier production deploy instantly. It turns off automatic promotion, so run `vercel promote <url>` once the fix is out. Migrations are not rolled back: write a new migration instead.
