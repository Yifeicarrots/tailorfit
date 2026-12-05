// Share of labeled items the selector picked. Null when nothing is labeled,
// since there is nothing to miss.
export function recall(picked: string[], mustInclude: string[]): number | null {
  if (mustInclude.length === 0) return null;
  const pickedIds = new Set(picked);
  const hits = mustInclude.filter((id) => pickedIds.has(id)).length;
  return hits / mustInclude.length;
}

// Share of picks that are labeled items. Null when nothing was picked.
export function precision(
  picked: string[],
  mustInclude: string[],
): number | null {
  if (picked.length === 0) return null;
  const labeledIds = new Set(mustInclude);
  const hits = picked.filter((id) => labeledIds.has(id)).length;
  return hits / picked.length;
}

export const RECALL_TARGET = 0.9;

export type FixtureOutcome =
  | { name: string; ok: true; picked: string[]; mustInclude: string[] }
  | { name: string; ok: false; error: string; mustInclude: string[] };

export type FixtureScore = {
  name: string;
  picked: string[];
  mustInclude: string[];
  recall: number | null;
  precision: number | null;
  error?: string;
};

export type EvalSummary = {
  fixtures: FixtureScore[];
  averageRecall: number | null;
  averagePrecision: number | null;
  meetsRecallTarget: boolean;
};

function average(values: (number | null)[]): number | null {
  const scored = values.filter((v): v is number => v !== null);
  if (scored.length === 0) return null;
  return scored.reduce((sum, v) => sum + v, 0) / scored.length;
}

// A selector error counts as recall 0, so failed runs never raise the average.
function scoreFixture(outcome: FixtureOutcome): FixtureScore {
  if (!outcome.ok) {
    return {
      name: outcome.name,
      picked: [],
      mustInclude: outcome.mustInclude,
      recall: 0,
      precision: null,
      error: outcome.error,
    };
  }
  return {
    name: outcome.name,
    picked: outcome.picked,
    mustInclude: outcome.mustInclude,
    recall: recall(outcome.picked, outcome.mustInclude),
    precision: precision(outcome.picked, outcome.mustInclude),
  };
}

export function summarize(outcomes: FixtureOutcome[]): EvalSummary {
  const fixtures = outcomes.map(scoreFixture);
  const averageRecall = average(fixtures.map((f) => f.recall));
  return {
    fixtures,
    averageRecall,
    averagePrecision: average(fixtures.map((f) => f.precision)),
    meetsRecallTarget: averageRecall !== null && averageRecall >= RECALL_TARGET,
  };
}
