import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { callClaude } from "@/lib/claude";
import { CLAUDE_MODEL } from "@/lib/config";
import { parseFixture, type EvalFixture } from "@/lib/eval/fixture";
import {
  formatReport,
  resultsFileName,
  toResultsRecord,
} from "@/lib/eval/results";
import { summarize, type FixtureOutcome } from "@/lib/eval/score";
import { selectExperiences } from "@/lib/pipeline/experienceSelector";

const FIXTURES_DIR = fileURLToPath(new URL("./fixtures", import.meta.url));
const RESULTS_DIR = fileURLToPath(new URL("./results", import.meta.url));

// Unlabeled fixtures are skipped; any other invalid fixture stops the run.
function loadFixtures(): { fixtures: EvalFixture[]; skipped: string[] } {
  const fixtures: EvalFixture[] = [];
  const skipped: string[] = [];
  const files = readdirSync(FIXTURES_DIR)
    .filter((file) => file.endsWith(".json"))
    .sort();
  for (const file of files) {
    const parsed = parseFixture(
      JSON.parse(readFileSync(path.join(FIXTURES_DIR, file), "utf8")),
    );
    if (parsed.ok) {
      fixtures.push(parsed.fixture);
    } else if (parsed.unlabeled) {
      skipped.push(file);
    } else {
      throw new Error(
        `Invalid fixture ${file}:\n${parsed.problems.join("\n")}`,
      );
    }
  }
  return { fixtures, skipped };
}

// Records picked IDs only, never Claude's reasons.
async function runFixture(fixture: EvalFixture): Promise<FixtureOutcome> {
  const outcome = await selectExperiences(
    { library: fixture.library, jobDescription: fixture.jobDescription },
    callClaude,
  );
  return outcome.ok
    ? {
        name: fixture.name,
        ok: true,
        picked: outcome.result.selected.map((pick) => pick.id),
        mustInclude: fixture.mustInclude,
      }
    : {
        name: fixture.name,
        ok: false,
        error: outcome.error,
        mustInclude: fixture.mustInclude,
      };
}

it("selector meets the average recall target on every labeled fixture", async () => {
  const { fixtures, skipped } = loadFixtures();

  const outcomes: FixtureOutcome[] = [];
  for (const fixture of fixtures) {
    outcomes.push(await runFixture(fixture));
  }

  const date = new Date();
  const record = toResultsRecord(summarize(outcomes), {
    date,
    model: CLAUDE_MODEL,
    skipped,
  });
  mkdirSync(RESULTS_DIR, { recursive: true });
  writeFileSync(
    path.join(RESULTS_DIR, resultsFileName(date)),
    `${JSON.stringify(record, null, 2)}\n`,
  );
  console.log(formatReport(record));

  expect(record.meetsRecallTarget).toBe(true);
});
