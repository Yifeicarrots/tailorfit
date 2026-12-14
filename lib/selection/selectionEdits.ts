import type {
  Experience,
  ExperienceLibrary,
  SelectionResult,
} from "@/lib/types";

// SelectionResult needs a non-empty reason, so items the user adds get this one.
export const MANUAL_REASON = "Added by you";

export function removeFromSelection(
  selection: SelectionResult,
  id: string,
): SelectionResult {
  return { selected: selection.selected.filter((item) => item.id !== id) };
}

export function addToSelection(
  selection: SelectionResult,
  id: string,
): SelectionResult {
  if (selection.selected.some((item) => item.id === id)) return selection;
  return { selected: [...selection.selected, { id, reason: MANUAL_REASON }] };
}

export function unselectedItems(
  library: ExperienceLibrary,
  selection: SelectionResult,
): Experience[] {
  const selectedIds = new Set(selection.selected.map((item) => item.id));
  return library.filter((item) => !selectedIds.has(item.id));
}

// Items deleted from the library after the selection was saved are dropped.
export function selectedExperiences(
  library: ExperienceLibrary,
  selection: SelectionResult,
): Experience[] {
  const byId = new Map(library.map((item) => [item.id, item]));
  return selection.selected.flatMap((item) => {
    const experience = byId.get(item.id);
    return experience ? [experience] : [];
  });
}
