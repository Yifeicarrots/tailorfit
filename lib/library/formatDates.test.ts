import { describe, expect, it } from "vitest";
import { formatMonth } from "@/lib/library/formatDates";

describe("formatMonth", () => {
  it("formats YYYY-MM as a short month name and year", () => {
    expect(formatMonth("2025-06")).toBe("Jun 2025");
    expect(formatMonth("2024-01")).toBe("Jan 2024");
    expect(formatMonth("2023-12")).toBe("Dec 2023");
  });
});
