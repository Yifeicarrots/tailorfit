import { describe, expect, it } from "vitest";
import { summarize } from "./score";
import { formatReport, resultsFileName, toResultsRecord } from "./results";

const date = new Date("2026-12-04T21:35:37.123Z");

const summary = summarize([
  {
    name: "data-analyst",
    ok: true,
    picked: ["exp-1", "proj-1"],
    mustInclude: ["exp-1"],
  },
  { name: "fits-nothing", ok: true, picked: [], mustInclude: [] },
  {
    name: "broken",
    ok: false,
    error: "Claude returned an invalid selection response twice",
    mustInclude: ["exp-2"],
  },
]);

describe("resultsFileName", () => {
  it("names the file by the UTC run time, with no colons", () => {
    expect(resultsFileName(date)).toBe("selector-2026-12-04T21-35-37Z.json");
  });
});

describe("toResultsRecord", () => {
  it("keeps the run date, model, IDs, and scores, and nothing else", () => {
    const record = toResultsRecord(summary, {
      date,
      model: "claude-sonnet-5-5",
      skipped: ["unlabeled-fixture"],
    });

    expect(record).toEqual({
      date: "2026-12-04T21:35:37.123Z",
      model: "claude-sonnet-5-5",
      recallTarget: 0.9,
      averageRecall: 0.5,
      averagePrecision: 0.5,
      meetsRecallTarget: false,
      fixtures: summary.fixtures,
      skipped: ["unlabeled-fixture"],
    });
  });
});

describe("formatReport", () => {
  const record = toResultsRecord(summary, {
    date,
    model: "claude-sonnet-5-5",
    skipped: ["unlabeled-fixture"],
  });
  const report = formatReport(record);

  it("prints a line per fixture with its scores or its error", () => {
    const lines = report.split("\n");

    expect(lines.find((l) => l.includes("data-analyst"))).toEqual(
      expect.stringMatching(/recall 100\.0%.*precision 50\.0%/),
    );
    expect(lines.find((l) => l.includes("fits-nothing"))).toEqual(
      expect.stringMatching(/recall n\/a.*precision n\/a.*picked 0/),
    );
    expect(lines.find((l) => l.includes("broken"))).toEqual(
      expect.stringContaining("invalid selection response twice"),
    );
  });

  it("lists skipped fixtures", () => {
    expect(report).toContain("unlabeled-fixture");
  });

  it("prints the averages and FAIL when below the target", () => {
    expect(report).toMatch(/average recall 50\.0%/i);
    expect(report).toContain("FAIL");
    expect(report).not.toContain("PASS");
  });

  it("prints PASS when average recall meets the target", () => {
    const passing = toResultsRecord(
      summarize([
        { name: "found", ok: true, picked: ["exp-1"], mustInclude: ["exp-1"] },
      ]),
      { date, model: "claude-sonnet-5-5", skipped: [] },
    );

    expect(formatReport(passing)).toContain("PASS");
  });

  it("shows one decimal place so 89.5% never rounds up to look like a pass", () => {
    const labels = Array.from({ length: 200 }, (_, i) => `exp-${i}`);
    const almost = toResultsRecord(
      summarize([
        {
          name: "almost",
          ok: true,
          picked: labels.slice(0, 179),
          mustInclude: labels,
        },
      ]),
      { date, model: "claude-sonnet-5-5", skipped: [] },
    );

    expect(formatReport(almost)).toMatch(/average recall 89\.5%/i);
  });
});
