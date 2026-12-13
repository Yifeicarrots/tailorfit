# Plan: #5 Job description and selection review screen

## Context
Issue #5 (stories 2–4). The user pastes a job description, the selector picks items with reasons, the user adds or removes items, and "Continue" saves the job description and selection and opens `/review`. The rewriter (#6) and the comparison screen (#7) are both on main but not connected, because `/review` still shows fixtures. So this work also connects `/review` to the saved selection and `rewriteAction`, which makes the flow work end to end. `lib/types.ts` stays unchanged. Explore notes: `docs/notes/05-job-selection-explore.md`.

## Shape
- **`lib/storage/storage.ts`** (TDD): `saveJobDescription` / `loadJobDescription` (string; missing or invalid → `""`), and `saveSelection` / `loadSelection` (`selectionResultSchema`; missing, corrupt, or invalid → `null`). Keys are `tailorfit:jobDescription` and `tailorfit:selection`. These reuse the existing `readJson`.
- **`lib/selection/selectionEdits.ts`** (TDD, pure):
  - `removeFromSelection(selection, id)`
  - `addToSelection(selection, id)`: appends `{ id, reason: MANUAL_REASON }` (`"Added by you"`), and does nothing if the ID is already selected
  - `unselectedItems(library, selection)`: in library order
  - `selectedExperiences(library, selection)`: returns `Experience[]` in selection order and drops IDs no longer in the library
- **`app/job/page.tsx`** (Server Component shell) + **`app/job/JobScreen.tsx`** (client): sign-in gate like `LibraryScreen`, plus an empty-library message linking to `/library`.
  - Job description text area, prefilled from storage. Editing it clears the shown selection.
  - "Find relevant items" calls `selectExperiencesAction(loadLibrary(...), jd)` inside `useTransition`, with a pending label.
  - On an error: the message and a "Try again" button.
  - Selected list: title, organization, and the reason ("Added by you" for manual items), each with a "Remove" button. Unselected list: each item has an "Add" button. If Claude picks nothing, the screen says so and you can still add items.
  - "Continue" (disabled when nothing is selected) saves the job description and selection, then `router.push("/review")`.
- **`app/review/page.tsx`** + **`app/review/ReviewScreen.tsx`** (client): loads the user name, library, job description, and selection.
  - Signed out → sign-in link. No saved selection or job description → link to `/job`.
  - Otherwise calls `rewriteAction({ experiences: selectedExperiences(...), jobDescription })` once on mount (a `useEffect` with a ref guard, so Strict Mode's double mount doesn't make two Claude calls), shows "Rewriting…", and shows errors with "Try again".
  - On success, renders the existing `BulletComparison` with the result and those experiences. `sampleRewrite.ts` stays, since tests use it.
- **`app/DemoSignIn.tsx`**: the signed-in view gets a "Tailor for a job" link to `/job`.

## TDD tests, in build order (red → green commits, refactor if needed)
A. storage: job description round trip; missing → `""`; selection round trip; missing, corrupt, or schema-invalid → `null`.
B. selectionEdits:
  - remove keeps the order of the rest
  - add appends with `"Added by you"` and doesn't duplicate
  - `unselectedItems` excludes selected items
  - `selectedExperiences` follows selection order and drops unknown IDs

## Commits
1. `docs(job): plan …` (copy of this plan to `docs/plans/05-job-selection-plan.md`)
2. `test(storage): [red] …` → `feat(storage): [green] …`
3. `test(selection): [red] …` → `feat(selection): [green] …`
4. `feat(job): job description and selection screen (#5)`
5. `feat(review): load saved selection and run the rewriter (#5, #7)`
6. `feat(home): link to the job description screen (#5)`

## Afterwards
- Comment on #7 saying `/review` is now connected (and which commit did it), without ticking my teammate's boxes.
- Defaults from the explore notes: the manual reason is "Added by you"; the order is Claude's picks then added items; rewrites aren't saved.

## Verification
- `npm test`, `npm run lint`, `npm run build`
- Browser checklist for you: sign in → library has items → /job → paste a job description → picks with reasons → remove one, add one → reload (the job description and selection persist after Continue) → Continue → /review rewrites the chosen items → accept or edit → final version. Also check the error path (for example, with the key unset) shows "Try again". Real Claude calls cost a little; I won't run them myself.
