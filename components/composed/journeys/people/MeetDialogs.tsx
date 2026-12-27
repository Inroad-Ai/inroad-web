"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { actionError, searchAgainWith, stopThenSearch } from "@/lib/data/meet-people";
import {
  SEARCH_COUNT_NOTE,
  intentFrom,
  optionLine,
  refineIntent,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { BriefForm } from "./MeetBrief";
import { RunningChoice } from "./RunningChoice";

/** Change who, why, where or who to leave out, and search again. */
export function BriefDialog({
  goal,
  running,
  onClose,
}: {
  goal: Goal;
  /** The search going on now, if one is. */
  running: MeetPeopleRun | null;
  onClose: () => void;
}) {
  return (
    <Modal open onClose={onClose} title="Edit your search">
      <BriefForm goal={goal} intent={intentFrom(goal.intent)} running={running} onDone={onClose} />
    </Modal>
  );
}

type Option = NonNullable<MeetPeopleRun["refine_options"]>[number];

/** A few ways to change the goal a little, each shown before it uses a search. */
export function RefineDialog({
  goal,
  options,
  running,
  onClose,
  onEdit,
}: {
  goal: Goal;
  options: Option[];
  running: MeetPeopleRun | null;
  onClose: () => void;
  onEdit: () => void;
}) {
  const [chosen, setChosen] = useState<Option | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async (keep?: boolean) => {
    if (!chosen) return;
    setBusy(true);
    setError(null);
    const intent = refineIntent(intentFrom(goal.intent), chosen);
    try {
      if (running && keep !== undefined) {
        await stopThenSearch(goal.id, running.run_id, keep, intent);
      } else {
        await searchAgainWith(goal.id, intent);
      }
      onClose();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Refine your search">
      <p className="text-sm text-ink-muted">
        {options.length
          ? "Each idea keeps your pipeline and changes one thing about it."
          : "Ideas appear after a search finishes."}
      </p>
      {options.length ? (
        <ul className="mt-4 grid gap-2">
          {options.map((option) => (
            <li key={option.label}>
              <button
                type="button"
                aria-pressed={chosen === option}
                onClick={() => setChosen(chosen === option ? null : option)}
                className={`w-full rounded-md border border-solid p-3 text-left transition duration-fast ease-standard ${
                  chosen === option
                    ? "border-accent bg-surface"
                    : "border-line bg-surface hover:border-line-strong"
                }`}
              >
                <span className="block text-sm font-sans-semibold text-ink">{option.label}</span>
                <span className="block text-sm text-ink-muted">{optionLine(option)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {chosen && running ? (
        <div className="mt-4 rounded-md bg-surface-raised p-4">
          <RunningChoice
            running={running}
            busy={busy}
            onStop={(keep) => void confirm(keep)}
            onWait={onClose}
          />
          {error ? <Notice className="mt-3">{error}</Notice> : null}
        </div>
      ) : chosen ? (
        <div className="mt-4 rounded-md bg-surface-raised p-4" role="group">
          <p className="text-sm text-ink-muted">{SEARCH_COUNT_NOTE}</p>
          <div className="mt-3 flex flex-wrap gap-2">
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
      <div className="mt-5 border-t border-line pt-4">
        <Button size="sm" className="border-solid" variant="quiet" onClick={onEdit}>
          Write your own change
        </Button>
      </div>
    </Modal>
  );
}
