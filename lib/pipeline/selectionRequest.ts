import "server-only";
import { z } from "zod";
import type { CallClaude } from "@/lib/claude";
import type { ExperienceLibrary } from "@/lib/types";
import { selectExperiences, type SelectionOutcome } from "./experienceSelector";
import { checkRequestSize } from "./requestLimits";

const jobDescriptionSchema = z.string().trim().min(1);

// The job description comes from a Server Action and is untrusted. The
// library is the signed-in user's, loaded from the database by the caller.
export async function selectFromRequest(
  jobDescription: unknown,
  library: ExperienceLibrary,
  callClaude: CallClaude,
): Promise<SelectionOutcome> {
  const parsed = jobDescriptionSchema.safeParse(jobDescription);
  if (!parsed.success) return { ok: false, error: "Enter a job description" };
  if (library.length === 0) {
    return { ok: false, error: "Add at least one item to your library first" };
  }
  const size = checkRequestSize(library, parsed.data);
  if (!size.ok) return size;
  try {
    return await selectExperiences(
      { library, jobDescription: parsed.data },
      callClaude,
    );
  } catch (error) {
    // callClaude's errors never include prompt or response content.
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The selection failed",
    };
  }
}
