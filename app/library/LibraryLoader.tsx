import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth/server";
import { db } from "@/lib/db/client";
import { listLibrary } from "@/lib/db/library";
import { LibraryEditor } from "./LibraryEditor";

// Reads the session and the database at request time, so it renders behind
// the Suspense boundary in page.tsx.
export async function LibraryLoader() {
  const userId = await getUserId();
  if (userId === null) redirect("/auth/sign-in");
  return <LibraryEditor initialLibrary={await listLibrary(db, userId)} />;
}
