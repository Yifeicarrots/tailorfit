// Share of labeled items the selector picked. Null when nothing is labeled,
// since there is nothing to miss.
export function recall(picked: string[], mustInclude: string[]): number | null {
  if (mustInclude.length === 0) return null;
  const pickedIds = new Set(picked);
  const hits = mustInclude.filter((id) => pickedIds.has(id)).length;
  return hits / mustInclude.length;
}

// Share of picks that are labeled items. Null when nothing was picked.
export function precision(
  picked: string[],
  mustInclude: string[],
): number | null {
  if (picked.length === 0) return null;
  const labeledIds = new Set(mustInclude);
  const hits = picked.filter((id) => labeledIds.has(id)).length;
  return hits / picked.length;
}
