import type { Draft } from "@/lib/db/drafts";
import { selectedExperiences } from "@/lib/selection/selectionEdits";
import type { Experience, ExperienceLibrary } from "@/lib/types";

export type RewriteRequest = {
  experiences: Experience[];
  jobDescription: string;
};

// The rewriter's input comes from what the user saved on /job and their own
// library, both loaded on the server, never from the browser. Items deleted
// from the library since are dropped; null means there's nothing to rewrite.
export function buildRewriteRequest(
  draft: Draft | null,
  library: ExperienceLibrary,
): RewriteRequest | null {
  if (!draft?.selection) return null;
  const experiences = selectedExperiences(library, draft.selection);
  if (experiences.length === 0) return null;
  return { experiences, jobDescription: draft.jobDescription };
}
