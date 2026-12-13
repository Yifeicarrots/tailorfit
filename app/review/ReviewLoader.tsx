import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth/server";
import { db } from "@/lib/db/client";
import { loadDraft } from "@/lib/db/drafts";
import { listLibrary } from "@/lib/db/library";
import { buildRewriteRequest } from "@/lib/review/rewriteRequestFromDraft";
import { ReviewScreen } from "./ReviewScreen";

// Reads what /job saved, the same way rewriteAction does. Renders behind
// the Suspense boundary in page.tsx.
export async function ReviewLoader() {
  const userId = await getUserId();
  if (userId === null) redirect("/auth/sign-in");
  const [library, draft] = await Promise.all([
    listLibrary(db, userId),
    loadDraft(db, userId),
  ]);
  return <ReviewScreen request={buildRewriteRequest(draft, library)} />;
}
