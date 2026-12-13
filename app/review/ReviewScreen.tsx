"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { RewriteOutcome } from "@/lib/pipeline/resumeRewriter";
import { selectedExperiences } from "@/lib/selection/selectionEdits";
import type { KeyValueStore } from "@/lib/storage/storage";
import {
  loadJobDescription,
  loadLibrary,
  loadSelection,
} from "@/lib/storage/storage";
import { useUserStore } from "../RequireSignIn";
import { rewriteAction } from "./actions";
import { BulletComparison } from "./BulletComparison";

const secondaryButton =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:cursor-default disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800";

// Reads what /job saved. Items deleted from the library since then are dropped.
function loadRequest(store: KeyValueStore) {
  const selection = loadSelection(store);
  const jobDescription = loadJobDescription(store);
  if (!selection || jobDescription.trim() === "") return null;
  const experiences = selectedExperiences(loadLibrary(store), selection);
  return experiences.length > 0 ? { experiences, jobDescription } : null;
}

export function ReviewScreen() {
  // Rendered only on the client (inside RequireSignIn).
  const store = useUserStore();
  const [request] = useState(() => loadRequest(store));
  const [outcome, setOutcome] = useState<RewriteOutcome | null>(null);
  const [isPending, startTransition] = useTransition();
  const started = useRef(false);

  function rewrite() {
    if (!request) return;
    startTransition(async () => {
      setOutcome(null);
      try {
        setOutcome(await rewriteAction(request));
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
