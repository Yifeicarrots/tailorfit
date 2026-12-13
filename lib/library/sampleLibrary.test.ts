import { describe, expect, it } from "vitest";
import { fillEmptyLibrary, sampleLibrary } from "@/lib/library/sampleLibrary";
import { experienceLibrarySchema, type ExperienceLibrary } from "@/lib/types";

describe("sampleLibrary", () => {
  it("passes the experience library schema", () => {
    expect(experienceLibrarySchema.safeParse(sampleLibrary).success).toBe(true);
  });

  it("has several items, including both experiences and projects", () => {
    expect(sampleLibrary.length).toBeGreaterThanOrEqual(4);
    const types = new Set(sampleLibrary.map((item) => item.type));
    expect(types).toEqual(new Set(["experience", "project"]));
  });

  it("uses unique item IDs and unique bullet IDs", () => {
    const itemIds = sampleLibrary.map((item) => item.id);
    const bulletIds = sampleLibrary.flatMap((item) =>
      item.bullets.map((bullet) => bullet.id),
    );
    expect(new Set(itemIds).size).toBe(itemIds.length);
    expect(new Set(bulletIds).size).toBe(bulletIds.length);
  });
});

describe("fillEmptyLibrary", () => {
  it("returns the sample library when the library is empty", () => {
    expect(fillEmptyLibrary([])).toEqual(sampleLibrary);
  });

  it("returns a library that has items unchanged, so saved items are never overwritten", () => {
    // Fictional person.
    const library: ExperienceLibrary = [
      {
        id: "mine",
        type: "project",
        title: "Garden Sensor",
        startDate: "2025-03",
        endDate: null,
        bullets: [{ id: "mine-b1", text: "Logged soil moisture with a microcontroller" }],
      },
    ];
    expect(fillEmptyLibrary(library)).toBe(library);
  });
});
