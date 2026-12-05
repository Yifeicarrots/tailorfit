// Share of labeled items the selector picked. Null when nothing is labeled,
// since there is nothing to miss.
export function recall(picked: string[], mustInclude: string[]): number | null {
  if (mustInclude.length === 0) return null;
  const pickedIds = new Set(picked);
  const hits = mustInclude.filter((id) => pickedIds.has(id)).length;
  return hits / mustInclude.length;
}
