# #5 Job description and selection review: exploration notes

Explore phase only. No code was written or changed.

## What #5 asks for

From `gh issue view 5` (stories 2, 3, 4; depends on #1, which is closed):

- Paste a job description
- Show each selected item with Claude's reason
- Add unselected items and remove selected ones
- Pass the final selection on in the shape of `SelectionResult`
- Show selector errors clearly, with a way to retry
- Load the library from `lib/storage/` and pass it to the selection Server Action as an argument
- Save the job description and final selection through `lib/storage/`, checked with Zod, so they survive a reload
- "Continue" saves them and opens `/review`, where #7 picks them up
- When the user is signed in, the home screen links to the job description screen

## State of the code it builds on

| File                                                                        | What it gives #5                                                                                                                                                                                    |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/types.ts`                                                              | `selectionResultSchema` / `SelectionResult` = `{ selected: { id, reason }[] }`, and `reason` must be non-empty. **Shared contract; not changing it.**                                               |
| `app/actions/selectExperiences.ts`                                          | `selectExperiencesAction(library, jobDescription)` → `SelectionOutcome` (`{ ok: true, result } \| { ok: false, error }`). Validates its arguments at runtime. Done in #3.                           |
| `lib/pipeline/experienceSelector.ts`                                        | The selector retries once and returns an error on a bad response or unknown ID. Every ID it returns exists in the library it was given.                                                             |
| `app/review/actions.ts` + `lib/pipeline/rewriteRequest.ts`                  | `rewriteAction({ experiences, jobDescription })` → `RewriteOutcome`. It needs at least 1 experience and a non-empty job description. Done in #6 (closed).                                           |
| `app/review/page.tsx`                                                       | Still renders `sampleRewrite` fixtures. Connecting it to `rewriteAction` is #7's only open checkbox.                                                                                                |
| `app/review/BulletComparison.tsx`                                           | Client component taking `result: RewriteResult` and `experiences: Experience[]`. `initReview` **throws** if the result names an item that isn't in `experiences`.                                   |
| `lib/storage/storage.ts`                                                    | `KeyValueStore`, the private `readJson` (falls back on missing, corrupt, or invalid data), `loadLibrary`, `loadUserName`. Keys are prefixed `tailorfit:`. No job description or selection keys yet. |
| `lib/storage/storage.test.ts`                                               | The `fakeStore()` pattern and fictional fixtures.                                                                                                                                                   |
| `app/DemoSignIn.tsx`, `app/library/LibraryScreen.tsx`                       | The signed-in gate pattern: `useSyncExternalStore`, `undefined` = loading, `null` = signed out → "Please sign in first" plus a link. The home screen's signed-in view is where the new link goes.   |
| `lib/library/libraryEdits.ts`                                               | The model for pure list-editing functions in `lib/`, built with TDD.                                                                                                                                |
| `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` | Server Actions are called from client components by importing them from a `"use server"` file, inside event handlers, using `useTransition` for the pending state.                                  |

## What's on main from my teammate

- #6 (rewriter) is closed, and `rewriteAction` exists.
- #7 (comparison screen) is open. The UI and reducer are done, but the screen isn't connected to `rewriteAction`.
- Following your instruction ("if the rewriter and comparison screen are on main, connect them"), #5 will connect `/review` to the saved selection and `rewriteAction`. I'll leave a comment on #7 saying what was connected, rather than ticking my teammate's checkbox.

## Approach sketch (detail goes in the plan)

- **`lib/storage/` (TDD)**: `saveJobDescription` / `loadJobDescription` and `saveSelection` / `loadSelection`, checked with Zod (`selectionResultSchema`). Missing or invalid data returns `""` / `null`.
- **`lib/selection/` (TDD)**: pure functions for
  - removing an item
  - adding an item with a reason
  - listing unselected library items
  - resolving the selection to `Experience[]` in selection order, while dropping IDs no longer in the library (an item deleted after the selection was saved)
- **UI**: a new `/job` route (job description text area → "Find relevant items" → selected items with reasons, unselected items with "Add" → "Continue"). `/review` gains a client screen that loads the saved data, calls `rewriteAction`, shows a loading state, and shows an error with "Try again". The home screen gets a link.

## Decisions I'll make by default (tell me if you disagree)

1. **Reason for items you add yourself**: `SelectionResult` needs a non-empty reason, so manually added items get `"Added by you"` and are labeled that way in the UI.
2. **Order**: Claude's picks keep Claude's order, and items you add go at the end.
3. **Continue** is disabled when the selection is empty, since `rewriteAction` needs at least one item.
4. **Editing the job description** after running the selector clears the shown selection, so a selection never pairs with a job description it wasn't made for.
5. **The rewrite result isn't saved.** Reloading `/review` calls Claude again. Saving rewrites isn't in any issue, so it's out of scope.
6. **Route name** is `/job`.

## Open questions for you

None blocking. The six defaults above are the only choices, and all are easy to change later.
