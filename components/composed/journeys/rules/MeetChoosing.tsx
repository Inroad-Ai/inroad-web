"use client";

import { useState, type ReactNode } from "react";

import { ChoosePage } from "@/components/composed/screen/ChoosePage";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Choosing, Weights } from "@/lib/api-client/meet-people";
import { sameWeights } from "@/lib/data/choosing";
import { movesSummary } from "@/lib/data/choosing-reasons";
import { saveMyChoosing, useChoosing } from "@/lib/data/meet-people";
import { useChoosingPreview, useJustMissed } from "@/lib/data/use-meet-choosing";

import { useAction } from "../people/useAction";
import { JustMissed } from "./JustMissed";
import { LeaveOutTitles } from "./LeaveOutTitles";
import { WhatChanges } from "./WhatChanges";
import { WhoWePick } from "./WhoWePick";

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
    <ChoosePage
      info={HEADER.info}
      changed={changed}
      busy={action.busy}
      error={action.error}
      saved={done ? "Saved. Your list is in the new order." : null}
      summary={
        preview && !waiting ? movesSummary(preview.people ?? []) : "Working out the new order."
      }
      onSave={save}
      onBack={goBack}
      preview={
        <>
          {preview && tried ? (
            <WhatChanges
              preview={preview}
              saved={saved.weights}
              tried={tried.weights}
              changed={differs(tried)}
              waiting={waiting}
            />
          ) : null}
          {previewError ? <Notice boxed>{previewError}</Notice> : null}
          {!preview && !previewError ? <ListSkeleton label="Working out your list" /> : null}
          {justMissed.status === "error" ? (
            <ErrorBlock
              what="who just missed"
              message={justMissed.message}
              onRetry={justMissed.reload}
            />
          ) : null}
          {missed.length ? <JustMissed goalId={goalId} people={missed} /> : null}
        </>
      }
    >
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
    </ChoosePage>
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
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ListSkeleton label="Loading your choices" />
          <ListSkeleton label="Loading your list" />
        </div>
      ) : (
        <ErrorBlock what="your choices" message={state.message} onRetry={state.reload} />
      )}
    </>
  );
}
