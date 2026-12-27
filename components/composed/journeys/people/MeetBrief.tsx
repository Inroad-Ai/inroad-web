"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { TagInput } from "@/components/ui/TagInput";
import {
  actionError,
  searchAgainWith,
  startNewMeetGoal,
  stopThenSearch,
} from "@/lib/data/meet-people";
import { intentFrom, isBigChange, type MeetIntent } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { RunningChoice } from "./RunningChoice";

export function BriefForm({
  goal,
  intent,
  running = null,
  onDone,
}: {
  goal: Goal;
  intent: MeetIntent;
  running?: MeetPeopleRun | null;
  onDone: () => void;
}) {
  const [who, setWho] = useState(intent.who);
  const [why, setWhy] = useState(intent.why ?? "");
  const [where, setWhere] = useState(intent.where ?? []);
  const [leaveOut, setLeaveOut] = useState(intent.leave_out ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const { setActive } = useGoals();
  const next: MeetIntent = { who: who.trim(), why: why.trim(), where, leave_out: leaveOut };

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };
  const search = () =>
    run(async () => {
      await searchAgainWith(goal.id, next);
      onDone();
    });
  const stopAndSearch = (keepPeople: boolean) =>
    run(async () => {
      if (!running) return;
      await stopThenSearch(goal.id, running.run_id, keepPeople, next);
      onDone();
    });
  // Changing this goal's search while one runs needs a choice about that one first.
  const keep = () => (running ? (setAsking(false), setChoosing(true)) : void search());
  const startNew = () =>
    run(async () => {
      setActive(await startNewMeetGoal(next));
      onDone();
    });
  const submit = () => (isBigChange(intent.who, next.who) ? setAsking(true) : keep());

  if (choosing && running) {
    return (
      <div className="grid gap-4">
        <RunningChoice
          running={running}
          busy={busy}
          onStop={(keepPeople) => void stopAndSearch(keepPeople)}
          onWait={onDone}
        />
        {error ? <Notice>{error}</Notice> : null}
      </div>
    );
  }

  if (asking) {
    return (
      <div className="grid gap-4" role="group" aria-label="This looks like a different pipeline">
        <p className="text-sm text-ink">
          This looks like a different pipeline. Start a new one so the people you have found for
          &ldquo;
          {intent.who}&rdquo; stay in their own list?
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" loading={busy} onClick={() => void startNew()}>
            Start a new pipeline
          </Button>
          <Button size="sm" className="border-solid" variant="quiet" disabled={busy} onClick={keep}>
            Keep it in this pipeline
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setAsking(false)}>
            Back to editing
          </Button>
        </div>
        {error ? <Notice>{error}</Notice> : null}
      </div>
    );
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (who.trim()) submit();
      }}
    >
      <Field label="Who do you want to meet?" htmlFor="meet-who">
        <Input
          id="meet-who"
          value={who}
          maxLength={200}
          onChange={(event) => setWho(event.target.value)}
        />
      </Field>
      <Field label="Why? (optional)" htmlFor="meet-why" hint="It helps us judge who fits.">
        <Input
          id="meet-why"
          value={why}
          maxLength={500}
          onChange={(event) => setWhy(event.target.value)}
        />
      </Field>
      <Field label="Where? (optional)" hint="A city or country. Press Enter after each one.">
        <TagInput value={where} onChange={setWhere} placeholder="Karachi" addLabel="Add a place" />
      </Field>
      <Field label="Leave out (optional)" hint="Names or kinds of people to skip.">
        <TagInput
          value={leaveOut}
          onChange={setLeaveOut}
          placeholder="Recruiters"
          addLabel="Add someone to skip"
        />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" loading={busy} disabled={!who.trim()}>
          Save and search again
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onDone}>
          Cancel
        </Button>
      </div>
      {error ? <Notice>{error}</Notice> : null}
    </form>
  );
}
