import { describe, expect, it } from "vitest";
import { buildRewriteRequest } from "@/lib/review/rewriteRequestFromDraft";
import type { Experience, ExperienceLibrary } from "@/lib/types";

// Fictional person.
function item(id: string): Experience {
  return {
    id,
    type: "experience",
    title: `Role ${id}`,
    organization: "Maplewood Robotics",
    startDate: "2025-06",
    endDate: "2025-08",
    bullets: [{ id: `${id}-b1`, text: "Built a telemetry dashboard" }],
  };
}

const library: ExperienceLibrary = [item("a"), item("b"), item("c")];
const jobDescription = "Robotics intern at Lakeshore Labs.";

function draft(ids: string[]) {
  return {
    jobDescription,
    selection: { selected: ids.map((id) => ({ id, reason: "Relevant" })) },
  };
}

describe("buildRewriteRequest", () => {
  it("returns null without a draft or before anything is selected", () => {
    expect(buildRewriteRequest(null, library)).toBeNull();
    expect(
      buildRewriteRequest({ jobDescription, selection: null }, library),
    ).toBeNull();
  });

  it("returns the selected library items, in the selection's order, with the job description", () => {
    expect(buildRewriteRequest(draft(["c", "a"]), library)).toEqual({
      experiences: [item("c"), item("a")],
      jobDescription,
    });
  });

  it("drops selected items that were deleted from the library since", () => {
    expect(buildRewriteRequest(draft(["gone", "b"]), library)).toEqual({
      experiences: [item("b")],
      jobDescription,
    });
  });

  it("returns null when every selected item was deleted", () => {
    expect(buildRewriteRequest(draft(["gone"]), library)).toBeNull();
  });
});
