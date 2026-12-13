import { describe, expect, it } from "vitest";
import { sampleLibrary } from "@/lib/library/sampleLibrary";
import { experienceLibrarySchema } from "@/lib/types";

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
