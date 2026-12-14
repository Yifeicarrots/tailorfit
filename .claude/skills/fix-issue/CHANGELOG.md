# fix-issue changelog

## v2

v1 is archived unchanged in [`v1/SKILL.md`](v1/SKILL.md). The frontmatter, v1's
steps and the constraints are kept; the steps are renumbered around the
additions.

### Check for existing work before starting (step 1)

If the issue is closed, or `git log --grep "#<number>"` shows the work is
already on `main`, report what exists and stop.

**Why:** runs 1 and 2 were pointed at issues that were already closed and done
(#3 and #2). v1 has no step that checks for this, so catching it depended on
Claude noticing on its own. A wrong issue number should cost one check, not a
session.

### Setup: install dependencies (step 2)

If `node_modules` is missing, run `npm ci`. If that fails because the lock file
is out of sync, run `npm install` and report that `package-lock.json` changed.

**Why:** `node_modules` was missing, and `npm ci` failed
because `package-lock.json` was out of sync with `package.json`. v1 assumed the
tools were installed, so `npm test` couldn't run. `npm install` rewrites the
lock file, so the change has to be reported and not committed by accident.

### Check UI changes in a browser (step 7)

After lint, test and build pass, if the issue changes the UI, start
`npm run dev` and use the Playwright MCP to walk through the new behavior with
screenshots, then report anything broken.

**Why:** v1 couldn't verify UI changes in a browser. Unit tests cover `lib/`
only (TDD isn't required for UI components), and `npm run build` only checks
that pages compile. With the Playwright MCP set up (see
`docs/hw5/mcp-setup.md`), Claude can check the real UI itself.

v2 run on issue #8: completed with red/green/refactor commits; Playwright verified the dates on /library.
