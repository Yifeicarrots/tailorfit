# Playwright MCP setup

TailorFit uses the [Playwright MCP server](https://github.com/microsoft/playwright-mcp) so Claude Code can drive the real app in a browser. It can click, type, read localStorage and take screenshots, instead of a person clicking through and describing what they see.

## Why Playwright

- **The UI has no unit tests.** CLAUDE.md requires strict TDD only for `lib/`. Screens in `app/` were checked only by `npm run build`, which proves they compile, not that they work.
- **Our data lives in the browser.** The library is in `localStorage`, which server code and unit tests never see. Playwright can read it directly and check it against the schemas in `lib/types.ts`.
- **The GitHub MCP would add little.** The `gh` CLI already covers issues, comments and pushes in this repo.

## Setup (how to reproduce)

Requirements: Node.js (any version that runs this repo) and Claude Code.

1. Add the server at project scope, so it's written to the committed `.mcp.json` and shared with the team:

   ```bash
   claude mcp add playwright -s project -- npx @playwright/mcp@0.0.86
   ```

   The version is pinned so both teammates run the same server. It runs through `npx` and isn't added to `package.json`.

2. Check it's connected:

   ```bash
   claude mcp list        # playwright: npx @playwright/mcp@0.0.86 - ✔ Connected
   ```

   Claude Code asks you to approve project-scoped servers from `.mcp.json` the first time you open the repo.

3. Start the app with `npm run dev`. The demo used `http://localhost:3000`.

4. Ask Claude Code to use it, for example:

   > Use the Playwright MCP to check the library and review screens end to end, and save screenshots to docs/screenshots/.

The resulting config, [`.mcp.json`](../.mcp.json):

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["@playwright/mcp@0.0.86"],
      "env": {}
    }
  }
}
```

`/.playwright-mcp/` is in `.gitignore`. The server writes page snapshots and console logs there during a run.

## Demonstrated workflow: browser check of the library and review screens

Session log: [`session-logs/11-playwright-demo.txt`](session-logs/11-playwright-demo.txt). The demo starts at the prompt "Use the Playwright MCP to check the library and review screens", about line 1725. Screenshots: [`screenshots/`](screenshots/).

The browser ran on its own profile, starting with empty localStorage, so it behaved like a first-time user. No step calls the Claude API: the library uses localStorage, and `/review` uses the fictional sample data in `lib/review/sampleRewrite.ts`.

| Step                                              | Tools used                           | Checked                                                                                                                   | Screenshot                                                                                           |
| ------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Sign in as a demo user                            | `navigate`, `type`, `evaluate`       | Welcome message, and the name saved under `tailorfit:userName`                                                            | [01](screenshots/mcp-01-sign-in.png)                                                                 |
| Save an empty library form                        | `click`, `snapshot`                  | A message per field, fields marked invalid, and a summary alert                                                           | [02](screenshots/mcp-02-library-validation.png)                                                      |
| Add an experience and a current project           | `fill_form`, `click`, `evaluate`     | Saved JSON matches `experienceSchema`: `YYYY-MM` dates, `endDate: null` for current items, no empty `organization`, UUIDs | [03](screenshots/mcp-03-library-two-items.png)                                                       |
| Edit an item, then reload                         | `fill_form`, `navigate`, `evaluate`  | The edit persisted, and item and bullet IDs stayed the same (the selector and rewriter refer to them by ID)               | [04](screenshots/mcp-04-library-after-edit-and-reload.png)                                           |
| Delete: cancel, then confirm                      | `click`, `handle_dialog`, `evaluate` | Cancel kept the item; confirm removed it from the screen and storage. The home page then said "1 saved item".             | —                                                                                                    |
| Review: accept, edit, accept the flagged original | `click`, `type`, `snapshot`          | Status labels, disabled buttons after accepting, the reviewed counter, and the flag reason                                | [05](screenshots/mcp-05-review-initial.png), [06](screenshots/mcp-06-review-accepted-and-edited.png) |
| Review: final version                             | `snapshot`                           | Appears only at 5 of 5, with accepted rewrites, the edited text, and the flagged bullet's original                        | [07](screenshots/mcp-07-review-final-version.png)                                                    |
| Phone width (390px)                               | `resize`, `evaluate`                 | No horizontal scrolling                                                                                                   | [08](screenshots/mcp-08-review-phone-width.png)                                                      |
| Whole session                                     | `console_messages`                   | 0 errors, 0 warnings                                                                                                      | —                                                                                                    |

**What it found:**

- Library error messages stay visible after you fix the fields, until you click Save again. A small UX issue.
- The Next.js dev-tools button covers content at phone width. This only happens under `next dev`.

## What it enables

- **Claude checks its own UI work.** Before this, Claude could only say "the build passes, please click through it". Now it can open the page, act like a user, and report what happened, with screenshots as evidence.
- **Checks that span the UI and storage.** One step can click Save and then read `localStorage` to compare the stored JSON with the Zod schema. Neither a unit test nor a manual click-through does both.
- **Accessibility as a side effect.** The MCP finds elements through the accessibility tree (roles and labels). A control without a label is hard to drive, which flags it for screen readers too.

## Limits and gotchas

- **Next.js 16 keeps old pages in the DOM.** With `cacheComponents: true`, Next.js keeps up to 3 visited routes in the DOM, hidden by React's `<Activity>` with `display: none`. After navigating from `/library` back to `/`, a selector on `main` matched both pages, and Playwright reported a strict mode violation. This is documented behavior (see `node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md`, which names this Playwright error). Select by role and visible text, or take a snapshot without a target.
- **Element refs go stale.** Refs like `e42` come from the last snapshot. After a navigation or re-render, take a new snapshot before clicking.
- **Native dialogs block the page.** `confirm()` stops all other actions until `browser_handle_dialog` answers it.
- **It's not a test suite.** Each check runs once, in a conversation. Nothing re-runs it in CI. For checks that have to keep passing, write Playwright tests (which would mean asking before adding the dependency).
- **The real pipeline wasn't covered.** `/review` uses sample data until #5 and #7 are connected to the selector and rewriter. Testing those through the browser would call the real Claude API.
- **The browser can open any site.** By default the browser may request any origin (`--allowed-origins` narrows this, but Playwright's help says it isn't a security boundary). Use it only on `localhost`: TailorFit must not be deployed publicly, and pages from other sites could contain text that tries to instruct Claude.
