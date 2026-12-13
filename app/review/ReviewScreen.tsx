"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { RewriteOutcome } from "@/lib/pipeline/resumeRewriter";
import type { RewriteRequest } from "@/lib/review/rewriteRequestFromDraft";
import { rewriteAction } from "./actions";
import { BulletComparison } from "./BulletComparison";

const secondaryButton =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:cursor-default disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800";

// `request` is what /job saved, loaded on the server (ReviewLoader); null
// when there's nothing to rewrite yet. rewriteAction loads the same request
// on the server itself rather than taking it from here.
export function ReviewScreen({ request }: { request: RewriteRequest | null }) {
  const [outcome, setOutcome] = useState<RewriteOutcome | null>(null);
  const [isPending, startTransition] = useTransition();
  const started = useRef(false);

  function rewrite() {
    if (!request) return;
    startTransition(async () => {
      setOutcome(null);
      try {
        setOutcome(await rewriteAction());
      } catch {
        setOutcome({
          ok: false,
          error: "Couldn't reach the server. Check your connection.",
        });
      }
    });
  }

  // Run once on arrival. The ref stops Strict Mode's second mount from making
  // a second Claude call.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    rewrite();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!request) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        There&apos;s no selection to rewrite yet.{" "}
        <Link href="/job" className="font-medium underline">
          Choose items for a job
        </Link>
      </p>
    );
  }

  if (isPending || outcome === null) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400" aria-live="polite">
        Rewriting {request.experiences.length}{" "}
        {request.experiences.length === 1 ? "item" : "items"} for this job…
      </p>
    );
  }

  if (!outcome.ok) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
      >
        <p>Rewrite failed: {outcome.error}</p>
        <div className="flex gap-2">
          <button type="button" className={secondaryButton} onClick={rewrite}>
            Try again
          </button>
          <Link href="/job" className={secondaryButton}>
            Back to selection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <BulletComparison
      result={outcome.result}
      experiences={request.experiences}
    />
  );
}
