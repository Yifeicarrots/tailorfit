import { describe, expect, it } from "vitest";
import type { ExperienceLibrary } from "@/lib/types";
import { parseFixture } from "./fixture";

const library: ExperienceLibrary = [
  {
    id: "exp-1",
    type: "experience",
    title: "Data Analyst Intern",
    organization: "Harborview Transit Authority",
    startDate: "2025-06",
    endDate: "2025-08",
    bullets: [{ id: "b-1", text: "Built ridership dashboards in SQL" }],
  },
  {
    id: "proj-1",
    type: "project",
    title: "Trail Conditions App",
    startDate: "2024-09",
    endDate: null,
    bullets: [{ id: "b-2", text: "Wrote a React Native app for hikers" }],
  },
];

const validFixture = {
  name: "data-analyst",
  library,
  jobDescription: "Entry-level data analyst. SQL and dashboards required.",
  mustInclude: ["exp-1"],
};

describe("parseFixture", () => {
  it("accepts a valid fixture", () => {
    expect(parseFixture(validFixture)).toEqual({
      ok: true,
      fixture: validFixture,
    });
  });

  it("accepts an empty mustInclude list as a label", () => {
    const fixture = { ...validFixture, mustInclude: [] };

    expect(parseFixture(fixture)).toEqual({ ok: true, fixture });
  });

  it("rejects a library that fails the experience schema", () => {
    const result = parseFixture({
      ...validFixture,
      library: [{ ...library[0], bullets: [] }],
    });

    expect(result.ok).toBe(false);
    expect(!result.ok && result.unlabeled).toBe(false);
    expect(!result.ok && result.problems).toEqual([
      expect.stringContaining("library"),
    ]);
  });

  it("reports a fixture with no mustInclude key as unlabeled", () => {
    const { mustInclude: _, ...unlabeled } = validFixture;
    void _;

    const result = parseFixture(unlabeled);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.unlabeled).toBe(true);
  });

  it("rejects a mustInclude ID that is not in the library, naming it", () => {
    const result = parseFixture({ ...validFixture, mustInclude: ["exp-9"] });

    expect(result.ok).toBe(false);
    expect(!result.ok && result.unlabeled).toBe(false);
    expect(!result.ok && result.problems).toEqual([
      expect.stringContaining("exp-9"),
    ]);
  });

  it("rejects a duplicate mustInclude ID", () => {
    const result = parseFixture({
      ...validFixture,
      mustInclude: ["exp-1", "exp-1"],
    });

    expect(result.ok).toBe(false);
    expect(!result.ok && result.problems).toEqual([
      expect.stringContaining("exp-1"),
    ]);
  });

  it("rejects an empty job description", () => {
    const result = parseFixture({ ...validFixture, jobDescription: "  " });

    expect(result.ok).toBe(false);
    expect(!result.ok && result.problems).toEqual([
      expect.stringContaining("jobDescription"),
    ]);
  });
});
