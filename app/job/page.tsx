import Link from "next/link";
import { Suspense } from "react";
import { JobLoader } from "./JobLoader";

export default function JobPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
        <h1 className="text-2xl font-semibold">Tailor for a job</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Paste the job description. TailorFit picks the most relevant items
          from your library and explains why. Adjust the picks, then continue
          to rewriting.
        </p>
      </header>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <JobLoader />
      </Suspense>
    </main>
  );
}
