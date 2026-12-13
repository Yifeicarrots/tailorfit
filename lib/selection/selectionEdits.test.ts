import { describe, expect, it } from "vitest";
import {
  addToSelection,
  MANUAL_REASON,
  removeFromSelection,
  selectedExperiences,
  unselectedItems,
} from "@/lib/selection/selectionEdits";
import type { ExperienceLibrary, SelectionResult } from "@/lib/types";

// Fictional person.
const library: ExperienceLibrary = [
  {
    id: "exp-1",
    type: "experience",
    title: "Data Intern",
    organization: "Harborview Transit",
    startDate: "2025-06",
    endDate: "2025-08",
    bullets: [{ id: "b-1", text: "Built ridership dashboards" }],
  },
  {
    id: "exp-2",
    type: "experience",
    title: "Barista",
    organization: "Copper Kettle Cafe",
    startDate: "2023-01",
    endDate: null,
    bullets: [{ id: "b-2", text: "Trained four new staff" }],
  },
  {
    id: "proj-1",
    type: "project",
    title: "Bus Delay Tracker",
    startDate: "2024-09",
    endDate: "2024-12",
    bullets: [{ id: "b-3", text: "Mapped delays with Python" }],
  },
];

const selection: SelectionResult = {
  selected: [
    { id: "proj-1", reason: "Python analysis of transit data" },
    { id: "exp-1", reason: "Dashboards for a transit agency" },
  ],
};

describe("removeFromSelection", () => {
  it("removes the item and keeps the order of the rest", () => {
    const withThree = addToSelection(selection, "exp-2");
    expect(removeFromSelection(withThree, "exp-1")).toEqual({
      selected: [
        { id: "proj-1", reason: "Python analysis of transit data" },
        { id: "exp-2", reason: MANUAL_REASON },
      ],
    });
  });

  it("returns the same items when the ID isn't selected", () => {
    expect(removeFromSelection(selection, "exp-2")).toEqual(selection);
  });
});

describe("addToSelection", () => {
  it("appends the item with the manual reason", () => {
    expect(MANUAL_REASON).toBe("Added by you");
    expect(addToSelection(selection, "exp-2").selected).toEqual([
      ...selection.selected,
      { id: "exp-2", reason: "Added by you" },
    ]);
  });

  it("doesn't add an item that is already selected", () => {
    expect(addToSelection(selection, "exp-1")).toEqual(selection);
  });

  it("doesn't change the selection it was given", () => {
    addToSelection(selection, "exp-2");
    expect(selection.selected).toHaveLength(2);
  });
});

describe("unselectedItems", () => {
  it("returns library items not in the selection, in library order", () => {
    expect(unselectedItems(library, selection).map((e) => e.id)).toEqual([
      "exp-2",
    ]);
  });

  it("returns the whole library for an empty selection", () => {
    expect(unselectedItems(library, { selected: [] })).toEqual(library);
  });
});

describe("selectedExperiences", () => {
  it("returns the selected experiences in selection order", () => {
    expect(selectedExperiences(library, selection).map((e) => e.id)).toEqual([
      "proj-1",
      "exp-1",
    ]);
  });

  it("drops IDs that are no longer in the library", () => {
    const stale = addToSelection(selection, "deleted-item");
    expect(selectedExperiences(library, stale).map((e) => e.id)).toEqual([
      "proj-1",
      "exp-1",
    ]);
  });
});
