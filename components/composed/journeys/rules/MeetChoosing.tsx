"use client";

import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TagInput } from "@/components/ui/TagInput";
import type { Choosing } from "@/lib/api-client/meet-people";
import { MAX_LEAVE_OUT, sameWeights, WEIGHT_FIELDS, weightWords } from "@/lib/data/choosing";
import { actionError, saveMyChoosing, useChoosing } from "@/lib/data/meet-people";

function Form({ goalId, saved }: { goalId: string; saved: Choosing }) {
  const [weights, setWeights] = useState(saved.weights);
  const [titles, setTitles] = useState(saved.leave_out_titles);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const changed =
    !sameWeights(weights, saved.weights) || titles.join("\n") !== saved.leave_out_titles.join("\n");

  async function save() {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await saveMyChoosing(goalId, { weights, leave_out_titles: titles });
      setNote("Saved. Your list is in the new order.");
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel title="What matters most">
      <div className="grid gap-4">
        {WEIGHT_FIELDS.map(({ key, label }) => (
          <div key={key} className="grid gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <label htmlFor={`weight-${key}`} className="font-sans-semibold text-ink">
                {label}
              </label>
              <span className="text-ink-muted">{weightWords(weights[key])}</span>
            </div>
            <input
              id={`weight-${key}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={weights[key]}
              aria-valuetext={weightWords(weights[key])}
              className="h-6 w-full accent-accent"
              onChange={(event) => {
                setNote(null);
                setWeights((now) => ({ ...now, [key]: Number(event.target.value) }));
              }}
            />
          </div>
        ))}
        <div className="grid gap-2">
          <p className="text-sm font-sans-semibold text-ink">Job titles to always leave out</p>
          <TagInput
            value={titles}
            onChange={(next) => {
              setNote(null);
              setTitles(next.slice(0, MAX_LEAVE_OUT));
            }}
            placeholder="For example: investor"
            addLabel="Add"
            inputLabel="Job title to leave out"
          />
          <p className="text-xs text-ink-muted">
            Up to {MAX_LEAVE_OUT}. People who were left out earlier come back only with the next
            search.
          </p>
        </div>
        {error ? <Notice>{error}</Notice> : null}
        {note ? <Notice tone="neutral">{note}</Notice> : null}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" loading={busy} disabled={!changed} onClick={() => void save()}>
            Save
          </Button>
          <Button
            size="sm"
            variant="quiet"
            disabled={busy || sameWeights(weights, saved.defaults)}
            onClick={() => {
              setNote(null);
              setWeights(saved.defaults);
            }}
          >
            Reset the sliders
          </Button>
        </div>
      </div>
    </Panel>
  );
}

export function MeetChoosing({ goalId }: { goalId: string }) {
  const state = useChoosing(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return <ErrorBlock what="your choices" message={state.message} onRetry={state.reload} />;
  }
  return <Form key={goalId} goalId={goalId} saved={state.data} />;
}
