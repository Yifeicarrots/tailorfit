# Plan: #4 Selector eval harness

## Context

Issue #4 measures the selector against "must include" labels written by the two team members. PRD target: at least 90% average recall. Scoring is pure functions in `lib/eval/`, built with strict TDD (Vitest skips `evals/`). The runner in `evals/` is glue and makes real API calls, so only people run it.

## Shape

- **`lib/eval/score.ts`**: `recall(picked, mustInclude)`, `precision(picked, mustInclude)`, `summarize(scores)`, `RECALL_TARGET = 0.9`.
- **`lib/eval/fixture.ts`**: `evalFixtureSchema` and `parseFixture(json: unknown)` → `{ ok: true; fixture } | { ok: false; unlabeled: boolean; problems: string[] }`.
- **`lib/eval/results.ts`**: `resultsFileName(date)`, `toResultsRecord(...)`, `formatReport(record)`.
- **`vitest.eval.config.ts` + `evals/selector.eval.ts`**: `npm run eval` reads `evals/fixtures/*.json`, runs `selectExperiences(…, callClaude)` on each labeled fixture, writes `evals/results/<file>`, and prints the report.

## Test cases, in build order

**A. `score.test.ts`**

1. Recall is 1 when every labeled item is picked.
2. Recall is the share of labeled items that were picked; extra picks don't lower it.
3. Recall is `null` when there are no labels.
4. Precision is the share of picks that are labeled items.
5. Precision is `null` when nothing was picked.
6. `summarize` averages recall and precision across fixtures, skipping `null`s; the target is met at exactly 0.90 and missed at 0.89.
7. A fixture where the selector returned an error counts as recall 0.
8. With no scorable fixtures, average recall is `null` and the target is missed.

**B. `fixture.test.ts`**

9. A valid fixture `{ name, library, jobDescription, mustInclude }` parses.
10. A library that fails `experienceLibrarySchema` is rejected.
11. A fixture with no `mustInclude` key is reported as unlabeled. `mustInclude: []` is a valid label.
12. A `mustInclude` ID that isn't in the library is rejected, and the problem names it.
13. A duplicate `mustInclude` ID is rejected.
14. An empty job description is rejected.

**C. `results.test.ts`**

15. `resultsFileName(date)` → `selector-2026-12-04T21-35-37Z.json` (UTC, no colons).
16. The results record has the date, model, each fixture's picked and labeled IDs, recall, precision or error, the averages, and pass/fail. It never includes Claude's reasons, job description text, or resume text.
17. `formatReport` prints one line per fixture with percentages, then the averages and PASS or FAIL against 90%.

**D. Runner (glue, not TDD)**

- Separate Vitest config so `npm test` never picks it up. Reuses `vitest.setup.ts` for `server-only`. Loads only `ANTHROPIC_API_KEY` from `.env.local` via Vite's `loadEnv`. No new dependency.
- Unlabeled fixtures are skipped with a note; invalid fixtures fail the run.

**E. Fixtures**

- Three fictional fixtures drafted by Claude **without a `mustInclude` key**: two job descriptions that match parts of the library, and one that matches nothing. The two team members add labels independently.

## Decisions

- `null` recall/precision means "undefined", not 0, and is skipped in averages. The "fits nothing" fixture is judged by its picked count.
- A selector error counts as recall 0 and precision `null`.
- Results files keep IDs and scores only, never reasons or text.
- `npm run eval` stays denied for Claude; the end-to-end run is for people.
