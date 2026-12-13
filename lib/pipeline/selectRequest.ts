import "server-only";
import { z } from "zod";
import type { CallClaude } from "@/lib/claude";
import { experienceLibrarySchema } from "@/lib/types";
import { selectExperiences, type SelectionOutcome } from "./experienceSelector";
import { checkRequestSize } from "./requestLimits";

// Server Actions are reachable by direct POST, so their arguments are
// untrusted and checked here before any Claude call.
const selectRequestSchema = z.object({
  library: experienceLibrarySchema,
  jobDescription: z.string().trim().min(1),
});

export async function selectFromRequest(
  input: unknown,
  callClaude: CallClaude,
): Promise<SelectionOutcome> {
  const parsed = selectRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "The library or job description is invalid" };
  }
  const size = checkRequestSize(parsed.data.library, parsed.data.jobDescription);
  if (!size.ok) return size;
  try {
    return await selectExperiences(parsed.data, callClaude);
  } catch (error) {
    // callClaude's errors never include prompt or response content.
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The selection failed",
    };
  }
}
