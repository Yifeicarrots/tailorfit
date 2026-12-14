# Playwright MCP setup

## What it is

[Playwright MCP](https://github.com/microsoft/playwright-mcp) lets Claude Code
drive a real browser: open pages, click, type, and take screenshots. Claude
reads each page through its accessibility snapshot, so it finds buttons and
fields by their labels (for example "Continue as demo user") rather than by
screen coordinates.

## Setup

Add the server to the project:

```sh
claude mcp add playwright -s project -- npx @playwright/mcp@0.0.86
```

- `-s project` writes the server to `.mcp.json` at the repo root (committed
  in `7a11cdc`), so both teammates get it when they pull.
- The version is pinned to `0.0.86` instead of `@latest`, so an update can't
  change the tools without anyone noticing.

Confirm it's connected:

```sh
claude mcp list
```

```
playwright: npx @playwright/mcp@0.0.86 - ✔ Connected
```

**Approval prompt.** A server that comes from a project's `.mcp.json` doesn't
start until you approve it. The first time Claude Code opens in this repo, it
asks whether to use the MCP servers in `.mcp.json`. Choose to approve
`playwright`. After that, Claude Code asks for permission the first time it
uses each Playwright tool (`browser_navigate`, `browser_click`, and so on).

<!-- TODO(Steph): replace the paragraph above with the exact wording of the
prompt you saw, or add a screenshot of it. -->

## How to reproduce

```sh
npm ci
npm run dev        # http://localhost:3000
```

Then, in Claude Code, give it this prompt:

> Use Playwright to open localhost:3000. Sign in as the demo user "Steph",
> reload the page and confirm I'm still signed in, open the /library page and
> add one experience with two bullet points, reload and confirm it's still
> there, then sign out. Take a screenshot at each step, save them in
> docs/hw5/screenshots/, and report anything broken.

That run saved nine screenshots in [`screenshots/`](screenshots/):

| #   | Step                             | Screenshot                      |
| --- | -------------------------------- | ------------------------------- |
| 1   | Home page, signed out            | `01-home-signed-out.png`        |
| 2   | Signed in as Steph               | `02-signed-in.png`              |
| 3   | Still signed in after reload     | `03-signed-in-after-reload.png` |
| 4   | Empty `/library`                 | `04-library-empty.png`          |
| 5   | Form filled in, with two bullets | `05-form-filled.png`            |
| 6   | Experience saved                 | `06-experience-saved.png`       |
| 7   | Still there after reload         | `07-library-after-reload.png`   |
| 8   | Home shows "1 saved item"        | `08-home-before-sign-out.png`   |
| 9   | Signed out                       | `09-signed-out.png`             |

Every step passed, and the browser console had no errors or warnings. The
experience used in the test is fictional.

Playwright MCP also writes page snapshots and console logs to
`.playwright-mcp/` in the repo root. That folder is git-ignored.

## What it enabled

Claude Code can now check the UI itself instead of saying "I haven't tried
this in a browser." Before, it could only run `npm test`, `npm run lint` and
`npm run build`, and those don't cover the client components or
`localStorage` in a real browser. Now it can run a user story end to end,
take screenshots as evidence, and point out UI problems. In this run it
noticed that dates show as raw `2025-06 – 2025-08`.
