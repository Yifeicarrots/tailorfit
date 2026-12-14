import { describe, expect, it } from "vitest";
import { precision, recall, summarize } from "./score";

describe("recall", () => {
  it("is 1 when every labeled item is picked", () => {
    expect(recall(["exp-1", "proj-2"], ["exp-1", "proj-2"])).toBe(1);
  });

  it("is the share of labeled items that were picked, ignoring extra picks", () => {
    expect(
      recall(
        ["exp-1", "exp-3", "proj-1", "proj-2"],
        ["exp-1", "exp-2", "proj-1", "proj-3"],
      ),
    ).toBe(0.5);
  });

  it("is null when nothing is labeled", () => {
    expect(recall(["exp-1"], [])).toBeNull();
  });
});

describe("precision", () => {
  it("is the share of picks that are labeled items", () => {
    expect(
      precision(["exp-1", "exp-3", "proj-1", "proj-2"], ["exp-1", "proj-1"]),
    ).toBe(0.5);
  });

  it("is null when nothing is picked", () => {
    expect(precision([], ["exp-1"])).toBeNull();
  });
});

const ids = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}`);

describe("summarize", () => {
  it("scores each fixture and averages them, skipping null scores", () => {
    const summary = summarize([
      { name: "all found", ok: true, picked: ["a", "b"], mustInclude: ["a"] },
      { name: "fits nothing", ok: true, picked: ["c"], mustInclude: [] },
      { name: "none found", ok: true, picked: [], mustInclude: ["d", "e"] },
    ]);

    expect(summary.fixtures).toEqual([
      {
        name: "all found",
        picked: ["a", "b"],
        mustInclude: ["a"],
        recall: 1,
        precision: 0.5,
      },
      {
        name: "fits nothing",
        picked: ["c"],
        mustInclude: [],
        recall: null,
        precision: 0,
      },
      {
        name: "none found",
        picked: [],
        mustInclude: ["d", "e"],
        recall: 0,
        precision: null,
      },
    ]);
    expect(summary.averageRecall).toBe(0.5);
    expect(summary.averagePrecision).toBe(0.25);
  });

  it("meets the recall target at exactly 90%", () => {
    const labels = ids("exp", 10);
    const summary = summarize([
      {
        name: "nine of ten",
        ok: true,
        picked: labels.slice(0, 9),
        mustInclude: labels,
      },
    ]);

    expect(summary.averageRecall).toBe(0.9);
    expect(summary.meetsRecallTarget).toBe(true);
  });

  it("misses the recall target just below 90%", () => {
    const labels = ids("exp", 100);
    const summary = summarize([
      {
        name: "89 of 100",
        ok: true,
        picked: labels.slice(0, 89),
        mustInclude: labels,
      },
    ]);

    expect(summary.meetsRecallTarget).toBe(false);
  });

  it("counts a selector error as recall 0 with no precision", () => {
    const summary = summarize([
      { name: "found", ok: true, picked: ["a"], mustInclude: ["a"] },
      {
        name: "failed",
        ok: false,
        error: "Claude returned an invalid selection response twice",
        mustInclude: ["b"],
      },
    ]);

    expect(summary.fixtures[1]).toEqual({
      name: "failed",
      picked: [],
      mustInclude: ["b"],
      recall: 0,
      precision: null,
      error: "Claude returned an invalid selection response twice",
    });
    expect(summary.averageRecall).toBe(0.5);
    expect(summary.meetsRecallTarget).toBe(false);
  });

  it("has no average recall and misses the target when nothing can be scored", () => {
    const summary = summarize([
      { name: "fits nothing", ok: true, picked: [], mustInclude: [] },
    ]);

    expect(summary.averageRecall).toBeNull();
    expect(summary.averagePrecision).toBeNull();
    expect(summary.meetsRecallTarget).toBe(false);
  });
});
