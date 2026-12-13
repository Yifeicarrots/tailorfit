import type { ExperienceLibrary } from "@/lib/types";

// Current items (endDate null) first, then newest start date first.
// Array.prototype.toSorted is stable, so ties keep their saved order.
export function sortLibrary(library: ExperienceLibrary): ExperienceLibrary {
  return library.toSorted((a, b) => {
    const aCurrent = a.endDate === null ? 1 : 0;
    const bCurrent = b.endDate === null ? 1 : 0;
    if (aCurrent !== bCurrent) return bCurrent - aCurrent;
    return b.startDate.localeCompare(a.startDate);
  });
}
