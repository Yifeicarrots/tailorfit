import { describe, expect, it } from "vitest";
import { precision, recall } from "./score";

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
