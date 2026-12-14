"use client";

import { useState, useTransition } from "react";
import {
  emptyForm,
  formFromExperience,
  type ExperienceFormValues,
} from "@/lib/library/experienceForm";
import { formatDateRange } from "@/lib/library/formatDates";
import { sortLibrary } from "@/lib/library/libraryEdits";
import type { Experience, ExperienceLibrary } from "@/lib/types";
import { deleteItemAction, loadSampleAction, saveItemAction } from "./actions";
import { ExperienceForm } from "./ExperienceForm";

const newId = () => crypto.randomUUID();

const primaryButton =
  "rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButton =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

type Editing = { mode: "add" | "edit"; values: ExperienceFormValues } | null;

type LibraryOutcome = Awaited<ReturnType<typeof saveItemAction>>;

export function LibraryEditor({
  initialLibrary,
}: {
  initialLibrary: ExperienceLibrary;
}) {
  const [library, setLibrary] = useState<ExperienceLibrary>(initialLibrary);
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Runs a library action and shows the library as the database saved it.
  function persist(
    action: () => Promise<LibraryOutcome>,
    onSaved?: () => void,
  ) {
    startTransition(async () => {
      setError(null);
      try {
        const outcome = await action();
        if (!outcome.ok) {
          setError(outcome.error);
          return;
        }
        setLibrary(outcome.library);
        onSaved?.();
      } catch {
        setError("Couldn't save your changes. Please try again.");
      }
    });
  }

  function handleSave(experience: Experience) {
    persist(
      () => saveItemAction(experience),
      () => setEditing(null),
    );
  }

  function handleDelete(item: Experience) {
    if (!window.confirm(`Delete “${item.title}”? This can't be undone.`))
      return;
    persist(
      () => deleteItemAction(item.id),
      () => {
        if (editing?.values.id === item.id) setEditing(null);
      },
    );
  }

  return (
    <div className="flex flex-col gap-6" aria-busy={pending}>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </p>
      )}

      {editing?.mode === "add" ? (
        <ExperienceForm
          heading="Add an item"
          initialValues={editing.values}
          newId={newId}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <div>
          <button
            type="button"
            className={primaryButton}
            onClick={() =>
              setEditing({ mode: "add", values: emptyForm(newId) })
            }
          >
            Add an experience or project
          </button>
        </div>
      )}

      {library.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-zinc-600 dark:text-zinc-400">
            Your library is empty. Add your first experience or project, or load
            a fictional sample library to try the app.
          </p>
          <button
            type="button"
            className={secondaryButton}
            disabled={pending}
            onClick={() => persist(loadSampleAction)}
          >
            Load sample library
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {sortLibrary(library).map((item) =>
            editing?.mode === "edit" && editing.values.id === item.id ? (
              <li key={item.id}>
                <ExperienceForm
                  heading={`Edit “${item.title}”`}
                  initialValues={editing.values}
                  newId={newId}
                  onSave={handleSave}
                  onCancel={() => setEditing(null)}
                />
              </li>
            ) : (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.type === "project" ? "Project" : "Experience"}
                      </span>
                      <h2 className="font-semibold">{item.title}</h2>
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {item.organization ? `${item.organization} · ` : ""}
                      {formatDateRange(item)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() =>
                        setEditing({
                          mode: "edit",
                          values: formFromExperience(item),
                        })
                      }
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <ul className="list-disc pl-5 text-sm">
                  {item.bullets.map((bullet) => (
                    <li key={bullet.id}>{bullet.text}</li>
                  ))}
                </ul>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
