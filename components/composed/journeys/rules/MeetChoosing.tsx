"use client";

import { useState, type ReactNode } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePhone } from "@/hooks/useNarrow";
import type { Choosing, Weights } from "@/lib/api-client/meet-people";
import { sameWeights } from "@/lib/data/choosing";
import { movesSummary } from "@/lib/data/choosing-reasons";
import { saveMyChoosing, useChoosing } from "@/lib/data/meet-people";
import { useChoosingPreview, useJustMissed } from "@/lib/data/use-meet-choosing";

import { useAction } from "../people/useAction";
import { ChoosingBar } from "./ChoosingBar";
import { JustMissed } from "./JustMissed";
import { LeaveOutTitles } from "./LeaveOutTitles";
import { WhatChanges } from "./WhatChanges";
import { WhoWePick } from "./WhoWePick";

const PREVIEW_ID = "what-changes";

const HEADER = {
  title: "How we choose",
  icon: "lines",
  info: "What counts when we order your list, and who we never put on it.",
};

function Form({ goalId, saved, never }: { goalId: string; saved: Choosing; never: ReactNode }) {
  const [weights, setWeights] = useState(saved.weights);
  const [titles, setTitles] = useState(saved.leave_out_titles);
  const [done, setDone] = useState(false);
  const action = useAction();
  const phone = usePhone();
  const {
    preview,
    tried,
    waiting,
    error: previewError,
  } = useChoosingPreview(goalId, weights, titles);
  const justMissed = useJustMissed(goalId);
  const missed = justMissed.status === "ready" ? justMissed.data : [];
  const differs = (from: { weights: Weights; leave_out_titles: string[] }) =>
    !sameWeights(from.weights, saved.weights) ||
    from.leave_out_titles.join("\n") !== saved.leave_out_titles.join("\n");
  const changed = differs({ weights, leave_out_titles: titles });

  const save = () =>
    void action.run(async () => {
      await saveMyChoosing(goalId, { weights, leave_out_titles: titles });
      setDone(true);
    });

  const goBack = () => {
    setWeights(saved.weights);
    setTitles(saved.leave_out_titles);
  };

  return (
    <>
      <PageHeader
        {...HEADER}
        actions={
          changed && !phone ? (
            <>
              <Button
                size="sm"
                variant="quiet"
                className="border-solid max-sm:h-11"
                onClick={goBack}
              >
                Go back to before
              </Button>
              <Button size="sm" className="max-sm:h-11" loading={action.busy} onClick={save}>
                Use these from now on
              </Button>
            </>
          ) : null
        }
      />
      <div className="grid grid-cols-1 min-w-0 items-start gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-1 min-w-0 gap-4">
          {action.error ? <Notice boxed>{action.error}</Notice> : null}
          {done && !changed ? (
            <Notice tone="neutral" boxed>
              Saved. Your list is in the new order.
            </Notice>
          ) : null}
          <WhoWePick
            weights={weights}
            defaults={saved.defaults}
            onChange={(next) => {
              setDone(false);
              setWeights(next);
            }}
          />
          <LeaveOutTitles
            titles={titles}
            onChange={(next) => {
              setDone(false);
              setTitles(next);
            }}
          >
            {never}
          </LeaveOutTitles>
        </div>
        <div className="grid grid-cols-1 min-w-0 gap-4">
          {preview && tried ? (
            <WhatChanges
              id={PREVIEW_ID}
              preview={preview}
              saved={saved.weights}
              tried={tried.weights}
              changed={differs(tried)}
              waiting={waiting}
            />
          ) : null}
          {previewError ? <Notice boxed>{previewError}</Notice> : null}
          {!preview && !previewError ? <Skeleton className="h-64 rounded-card" /> : null}
          {justMissed.status === "error" ? (
            <ErrorBlock
              what="who just missed"
              message={justMissed.message}
              onRetry={justMissed.reload}
            />
          ) : null}
          {missed.length ? <JustMissed goalId={goalId} people={missed} /> : null}
        </div>
      </div>
      {changed && phone ? (
        <ChoosingBar
          summary={
            preview && !waiting ? movesSummary(preview.people ?? []) : "Working out the new order."
          }
          busy={action.busy}
          previewId={PREVIEW_ID}
          onSave={save}
          onBack={goBack}
        />
      ) : null}
    </>
  );
}

/** `never` is who is never contacted, kept in the leave out card. */
export function MeetChoosing({ goalId, never }: { goalId: string; never?: ReactNode }) {
  const state = useChoosing(goalId);
  if (state.status === "ready") {
    return <Form key={goalId} goalId={goalId} saved={state.data} never={never} />;
  }
  return (
    <>
      <PageHeader {...HEADER} />
      {state.status === "loading" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" role="status" aria-label="Loading">
          <Skeleton className="h-80 rounded-card" />
          <Skeleton className="h-80 rounded-card" />
        </div>
      ) : (
        <ErrorBlock what="your choices" message={state.message} onRetry={state.reload} />
      )}
    </>
  );
}
