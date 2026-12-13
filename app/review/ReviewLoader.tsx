import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth/server";
import { db } from "@/lib/db/client";
import { loadDraft } from "@/lib/db/drafts";
import { listLibrary } from "@/lib/db/library";
import { selectedExperiences } from "@/lib/selection/selectionEdits";
import { ReviewScreen } from "./ReviewScreen";

// Reads what /job saved. Items deleted from the library since then are
// dropped. Renders behind the Suspense boundary in page.tsx.
export async function ReviewLoader() {
  const userId = await getUserId();
  if (userId === null) redirect("/auth/sign-in");
  const [library, draft] = await Promise.all([
    listLibrary(db, userId),
    loadDraft(db, userId),
  ]);
  const experiences =
    draft?.selection ? selectedExperiences(library, draft.selection) : [];
  const request =
    draft && experiences.length > 0
      ? { experiences, jobDescription: draft.jobDescription }
      : null;
  return <ReviewScreen request={request} />;
}
