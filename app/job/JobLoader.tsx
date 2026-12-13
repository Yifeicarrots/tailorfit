import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth/server";
import { db } from "@/lib/db/client";
import { loadDraft } from "@/lib/db/drafts";
import { listLibrary } from "@/lib/db/library";
import { JobScreen } from "./JobScreen";

// Reads the session and the database at request time, so it renders behind
// the Suspense boundary in page.tsx.
export async function JobLoader() {
  const userId = await getUserId();
  if (userId === null) redirect("/auth/sign-in");
  const [library, draft] = await Promise.all([
    listLibrary(db, userId),
    loadDraft(db, userId),
  ]);
  return (
    <JobScreen
      library={library}
      initialJobDescription={draft?.jobDescription ?? ""}
      initialSelection={draft?.selection ?? null}
    />
  );
}
