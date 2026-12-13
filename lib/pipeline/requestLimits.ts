import type { ExperienceLibrary } from "@/lib/types";

// Caps on what a single Claude action may send, so one request can't carry
// an unbounded prompt. Checked after the session and rate-limit checks.
export const MAX_JOB_DESCRIPTION_CHARS = 20_000;
export const MAX_LIBRARY_CHARS = 100_000;

export function checkRequestSize(
  library: ExperienceLibrary,
  jobDescription: string,
): { ok: true } | { ok: false; error: string } {
  if (jobDescription.length > MAX_JOB_DESCRIPTION_CHARS) {
    return {
      ok: false,
      error: `The job description is too long (limit ${MAX_JOB_DESCRIPTION_CHARS.toLocaleString("en-US")} characters)`,
    };
  }
  if (JSON.stringify(library).length > MAX_LIBRARY_CHARS) {
    return {
      ok: false,
      error: `The library is too large to send (limit ${MAX_LIBRARY_CHARS.toLocaleString("en-US")} characters)`,
    };
  }
  return { ok: true };
}
