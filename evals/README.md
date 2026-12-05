# Selector evals

`npm run eval` runs the ExperienceSelector with the real Claude API on every
labeled fixture in `fixtures/`. It prints recall and precision for each fixture
and the averages, then saves the scores to `results/selector-<UTC time>.json`.
The PRD target is at least 90% average recall. Only people run it. It is not
part of `npm test` or CI.

## Fixtures

Each fixture is one JSON file:

```json
{
  "name": "data-analyst-transit",
  "library": [ ... ],
  "jobDescription": "...",
  "mustInclude": ["exp-transit", "exp-lab"]
}
```

- `library` must pass `experienceLibrarySchema` from `lib/types.ts`.
- All people, employers, and job descriptions are fictional.
- `mustInclude` lists the library IDs a good selection must contain. Only the
  two team members write these labels, each on their own. Claude never does.
  An empty list means the job fits nothing in the library.
- A fixture without a `mustInclude` key is **unlabeled**. The eval skips it
  and lists it as skipped in the report.
