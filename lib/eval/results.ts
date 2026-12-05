import { RECALL_TARGET, type EvalSummary, type FixtureScore } from "./score";

// Saved to evals/results/. Holds IDs and scores only, never Claude's reasons,
// job descriptions, or resume text.
export type ResultsRecord = {
  date: string;
  model: string;
  recallTarget: number;
  averageRecall: number | null;
  averagePrecision: number | null;
  meetsRecallTarget: boolean;
  fixtures: FixtureScore[];
  skipped: string[];
};

// UTC to the second, without colons, so same-day runs never collide.
export function resultsFileName(date: Date): string {
  const stamp = date.toISOString().slice(0, 19).replace(/:/g, "-");
  return `selector-${stamp}Z.json`;
}

export function toResultsRecord(
  summary: EvalSummary,
  run: { date: Date; model: string; skipped: string[] },
): ResultsRecord {
  return {
    date: run.date.toISOString(),
    model: run.model,
    recallTarget: RECALL_TARGET,
    averageRecall: summary.averageRecall,
    averagePrecision: summary.averagePrecision,
    meetsRecallTarget: summary.meetsRecallTarget,
    fixtures: summary.fixtures,
    skipped: run.skipped,
  };
}

// One decimal place, so 89.5% never rounds up to look like a pass.
function percent(value: number | null): string {
  return value === null ? "n/a" : `${(value * 100).toFixed(1)}%`;
}

function formatFixture(score: FixtureScore): string {
  if (score.error !== undefined) {
    return `  ${score.name}: ERROR ${score.error}`;
  }
  return (
    `  ${score.name}: recall ${percent(score.recall)}, ` +
    `precision ${percent(score.precision)}, ` +
    `picked ${score.picked.length}, labeled ${score.mustInclude.length}`
  );
}

export function formatReport(record: ResultsRecord): string {
  const lines = [
    `Selector eval ${record.date} (${record.model})`,
    ...record.fixtures.map(formatFixture),
  ];
  if (record.skipped.length > 0) {
    lines.push(`Skipped (unlabeled): ${record.skipped.join(", ")}`);
  }
  lines.push(
    `Average recall ${percent(record.averageRecall)}, ` +
      `average precision ${percent(record.averagePrecision)}, ` +
      `target ${percent(record.recallTarget)}: ` +
      (record.meetsRecallTarget ? "PASS" : "FAIL"),
  );
  return lines.join("\n");
}
