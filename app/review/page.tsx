import Link from "next/link";
import { Suspense } from "react";
import { ReviewLoader } from "./ReviewLoader";

export default function ReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link
          href="/job"
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Back to selection
        </Link>
        <h1 className="text-2xl font-semibold">Review your rewrites</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Compare each original bullet with its rewrite. Accept it or edit it so
          it still sounds like you.
        </p>
      </header>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <ReviewLoader />
      </Suspense>
    </main>
  );
}
