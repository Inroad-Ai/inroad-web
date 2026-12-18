"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { actionError, searchAgainWith } from "@/lib/data/meet-people";
import {
  SEARCH_COUNT_NOTE,
  intentFrom,
  optionLine,
  refineIntent,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

type Option = NonNullable<MeetPeopleRun["refine_options"]>[number];

/** A few ways to refine the goal, each a variation of it. One tap shows what
 * would be searched; nothing runs until the person confirms. */
export function MeetRefine({ goal, options }: { goal: Goal; options: Option[] }) {
  const [chosen, setChosen] = useState<Option | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!options.length) return null;

  const confirm = async () => {
    if (!chosen) return;
    setBusy(true);
    setError(null);
    try {
      await searchAgainWith(goal.id, refineIntent(intentFrom(goal.intent), chosen));
      setChosen(null);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Ways to refine your search">
      <h2 className="font-serif text-2xl text-ink">Refine your search</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Each idea keeps your goal and changes one thing about it.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <li key={option.label}>
            <button
              type="button"
              aria-pressed={chosen === option}
              onClick={() => setChosen(chosen === option ? null : option)}
              className={`h-full w-full rounded-md border p-4 text-left transition duration-fast ease-standard ${
                chosen === option
                  ? "border-ink bg-surface"
                  : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <span className="block font-sans-semibold text-ink">{option.label}</span>
              <span className="mt-1 block text-sm text-ink-muted">{optionLine(option)}</span>
            </button>
          </li>
        ))}
      </ul>
      {chosen ? (
        <div className="mt-4 rounded-md border border-line bg-surface p-5" role="group">
          <p className="text-sm text-ink">
            We will search for <span className="font-sans-semibold">{optionLine(chosen)}</span>.
          </p>
          <p className="mt-1 text-sm text-ink-muted">{SEARCH_COUNT_NOTE}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button size="sm" loading={busy} onClick={() => void confirm()}>
              Search
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => setChosen(null)}>
              Cancel
            </Button>
          </div>
          {error ? <Notice className="mt-3">{error}</Notice> : null}
        </div>
      ) : null}
    </section>
  );
}
