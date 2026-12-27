"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import type { WritingPreview } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useLiveReview } from "@/lib/data/review";
import {
  saveRules,
  saveTone,
  useWriting,
  useWritingRules,
  writePreview,
} from "@/lib/data/use-meet-writing";
import { latestLetter } from "@/lib/data/writing-rules";

import { useAction } from "../people/useAction";
import { MeetGate } from "./MeetGate";
import { WritingLearned } from "./WritingLearned";
import { WritingLetter } from "./WritingLetter";
import { AddRule, WritingRules } from "./WritingRules";
import { ToneChoice } from "./WritingTone";

function Page({ rules, goalId }: { rules: string[]; goalId: string }) {
  const save = useAction();
  const trying = useAction();
  const [problem, setProblem] = useState<string | null>(null);
  const [tried, setTried] = useState<{ key: string; preview: WritingPreview } | null>(null);
  const writing = useWriting(goalId);
  const info = writing.status === "ready" ? writing.data : null;
  const tone = info?.tone ?? "like_me";
  const people = useMeetGoalPeople(goalId);
  const drafts = useLiveReview().items;

  const all = people.status === "ready" ? uniquePeople(people.data) : [];
  const latest = latestLetter(drafts, all);
  // A preview holds only for the rules and tone it was written with.
  const key = JSON.stringify([rules, tone]);
  const preview = tried?.key === key ? tried.preview : null;
  const to = preview ? all.find((person) => person.id === preview.person_id) : null;
  const letter = preview
    ? {
        name: preview.name,
        role: [to?.title, to?.org].filter(Boolean).join(", "),
        subject: preview.subject,
        body: preview.body,
      }
    : latest;

  const onSave = (next: string[]) => {
    setProblem(null);
    void save.run(() => saveRules(next));
  };
  const shared = { rules, busy: save.busy, onSave, onProblem: setProblem };
  const onTry = info
    ? () =>
        void trying.run(async () => {
          setTried({ key, preview: await writePreview(goalId, rules, tone, latest?.personId) });
        })
    : null;

  return (
    <div className="grid grid-cols-1 min-w-0 items-start gap-4 lg:grid-cols-2">
      <div className="grid grid-cols-1 min-w-0 gap-4">
        {problem || save.error ? <Notice boxed>{problem ?? save.error}</Notice> : null}
        <WritingRules {...shared} />
        {writing.status === "error" ? (
          <ErrorBlock what="how it sounds" message={writing.message} onRetry={writing.reload} />
        ) : null}
        {info ? (
          <ToneChoice
            tone={tone}
            learnedFrom={info.learned_from}
            busy={save.busy}
            onChange={(next) => void save.run(() => saveTone(goalId, next))}
          />
        ) : null}
        <AddRule {...shared} />
      </div>
      <div className="grid grid-cols-1 min-w-0 gap-4">
        <WritingLetter
          letter={letter}
          tried={Boolean(preview)}
          busy={trying.busy}
          error={trying.error}
          onTry={onTry}
        />
        <WritingLearned learned={info?.learned ?? []} />
      </div>
    </div>
  );
}

function Loaded({ goalId }: { goalId: string }) {
  const state = useWritingRules();
  if (state.status === "loading") {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" role="status" aria-label="Loading">
        <Skeleton className="h-80 rounded-card" />
        <Skeleton className="h-80 rounded-card" />
      </div>
    );
  }
  if (state.status === "error") {
    return <ErrorBlock what="your rules" message={state.message} onRetry={state.reload} />;
  }
  return <Page rules={state.data} goalId={goalId} />;
}

export function WritingPage() {
  return (
    <Screen>
      <PageHeader
        title="How we write"
        icon="pen"
        info="Rules every message follows. You can still change each one before it goes."
      />
      <MeetGate>{(goal) => <Loaded goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
