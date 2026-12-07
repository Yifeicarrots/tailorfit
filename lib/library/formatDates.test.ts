import { describe, expect, it } from "vitest";
import { formatDateRange, formatMonth } from "@/lib/library/formatDates";

describe("formatMonth", () => {
  it("formats YYYY-MM as a short month name and year", () => {
    expect(formatMonth("2025-06")).toBe("Jun 2025");
    expect(formatMonth("2024-01")).toBe("Jan 2024");
    expect(formatMonth("2023-12")).toBe("Dec 2023");
  });
});

describe("formatDateRange", () => {
  it("formats a finished item as 'Mon YYYY – Mon YYYY'", () => {
    expect(formatDateRange({ startDate: "2025-06", endDate: "2025-08" })).toBe(
      "Jun 2025 – Aug 2025",
    );
  });

  it("shows 'Present' when the item has no end date", () => {
    expect(formatDateRange({ startDate: "2025-06", endDate: null })).toBe(
      "Jun 2025 – Present",
    );
  });
});
