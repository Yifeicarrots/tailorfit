"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveDraftAction } from "@/app/actions/drafts";
import { selectExperiencesAction } from "@/app/actions/selectExperiences";
import { formatDateRange } from "@/lib/library/formatDates";
import {
  addToSelection,
  MANUAL_REASON,
  removeFromSelection,
  selectedExperiences,
  unselectedItems,
} from "@/lib/selection/selectionEdits";
import type {
  Experience,
  ExperienceLibrary,
  SelectionResult,
} from "@/lib/types";
import { MAX_JOB_DESCRIPTION_CHARS } from "@/lib/pipeline/requestLimits";

const primaryButton =
  "rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButton =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

function ItemHeading({ item }: { item: Experience }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="font-semibold">{item.title}</h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {item.organization ? `${item.organization} · ` : ""}
        {formatDateRange(item)}
      </p>
    </div>
  );
}

// The library and the saved draft are loaded on the server (JobLoader).
export function JobScreen({
  library,
  initialJobDescription,
  initialSelection,
}: {
  library: ExperienceLibrary;
  initialJobDescription: string;
  initialSelection: SelectionResult | null;
}) {
  const router = useRouter();
  const [jobDescription, setJobDescription] = useState(initialJobDescription);
  const [selection, setSelection] = useState<SelectionResult | null>(
    initialSelection,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // The job description and selection are always saved together, so a saved
  // selection always belongs to the saved job description. Resolves to
  // whether the save worked.
  async function saveDraft(next: SelectionResult): Promise<boolean> {
    try {
      const outcome = await saveDraftAction({
        jobDescription,
        selection: next,
      });
      if (!outcome.ok) setError(outcome.error);
      return outcome.ok;
    } catch {
      setError("Couldn't save your selection. Check your connection.");
      return false;
    }
  }

  function persist(next: SelectionResult) {
    setSelection(next);
    startTransition(async () => {
      await saveDraft(next);
    });
  }

  function findItems() {
    setError(null);
    startTransition(async () => {
      try {
        const outcome = await selectExperiencesAction(jobDescription);
        if (outcome.ok) {
          setSelection(outcome.result);
          await saveDraft(outcome.result);
        } else {
          setError(outcome.error);
        }
      } catch {
        setError("Couldn't reach the server. Check your connection.");
      }
    });
  }

  function handleJobDescriptionChange(text: string) {
    setJobDescription(text);
    // A selection only fits the job description it was made for.
    setSelection(null);
    setError(null);
  }

  function handleContinue() {
    if (!selection) return;
    startTransition(async () => {
      if (await saveDraft(selection)) router.push("/review");
    });
  }

  if (library.length === 0) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Your library is empty, so there&apos;s nothing to pick from yet.{" "}
        <Link href="/library" className="font-medium underline">
          Add experiences and projects
        </Link>
      </p>
    );
  }

  const picked = selection ? selectedExperiences(library, selection) : [];
  const reasons = new Map(selection?.selected.map((s) => [s.id, s.reason]));
  const others = selection ? unselectedItems(library, selection) : [];

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <label htmlFor="job-description" className="text-sm font-medium">
          Job description
        </label>
        <textarea
          id="job-description"
          rows={10}
          maxLength={MAX_JOB_DESCRIPTION_CHARS}
          value={jobDescription}
          onChange={(event) => handleJobDescriptionChange(event.target.value)}
          placeholder="Paste the full job posting here"
          className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <div>
          <button
            type="button"
            className={primaryButton}
            disabled={isPending || jobDescription.trim() === ""}
            onClick={findItems}
          >
            {isPending ? "Finding relevant items…" : "Find relevant items"}
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          >
            <p>Selection failed: {error}</p>
            <div>
              <button
                type="button"
                className={secondaryButton}
                disabled={isPending}
                onClick={findItems}
              >
                Try again
              </button>
            </div>
          </div>
        )}
      </section>

      {selection && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">
              Selected ({picked.length})
            </h2>
            {picked.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-400">
                Nothing in your library is a strong fit for this job. You can
                still add items below.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {picked.map((item) => {
                  const reason = reasons.get(item.id);
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
                    >
                      <div className="flex flex-col gap-2">
                        <ItemHeading item={item} />
                        <p className="text-sm">
                          <span className="font-medium">
                            {reason === MANUAL_REASON ? "" : "Why: "}
                          </span>
                          {reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() =>
                          persist(removeFromSelection(selection, item.id))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {others.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">
                Not selected ({others.length})
              </h2>
              <ul className="flex flex-col gap-3">
                {others.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-dashed border-zinc-300 p-4 dark:border-zinc-700"
                  >
                    <ItemHeading item={item} />
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() =>
                        persist(addToSelection(selection, item.id))
                      }
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-col gap-2">
            <div>
              <button
                type="button"
                className={primaryButton}
                disabled={isPending || picked.length === 0}
                onClick={handleContinue}
              >
                Continue to rewriting
              </button>
            </div>
            {picked.length === 0 && (
              <p className="text-sm text-zinc-500">
                Select at least one item to continue.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
