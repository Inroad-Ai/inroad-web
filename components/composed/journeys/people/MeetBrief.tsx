"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { TagInput } from "@/components/ui/TagInput";
import { actionError, searchAgainWith, startNewMeetGoal } from "@/lib/data/meet-people";
import { intentFrom, isBigChange, type MeetIntent } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

function Row({ label, children }: { label: string; children: string | null }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-4">
      <dt className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">{label}</dt>
      <dd className="text-sm text-ink">
        {children || <span className="text-ink-faint">Not set</span>}
      </dd>
    </div>
  );
}

function BriefForm({
  goal,
  intent,
  onDone,
}: {
  goal: Goal;
  intent: MeetIntent;
  onDone: () => void;
}) {
  const [who, setWho] = useState(intent.who);
  const [why, setWhy] = useState(intent.why ?? "");
  const [where, setWhere] = useState(intent.where ?? []);
  const [leaveOut, setLeaveOut] = useState(intent.leave_out ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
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
  const keep = () =>
    run(async () => {
      await searchAgainWith(goal.id, next);
      onDone();
    });
  const startNew = () =>
    run(async () => {
      setActive(await startNewMeetGoal(next));
      onDone();
    });
  const submit = () => (isBigChange(intent.who, next.who) ? setAsking(true) : void keep());

  if (asking) {
    return (
      <div className="grid gap-4" role="group" aria-label="This looks like a different goal">
        <p className="text-sm text-ink">
          This looks like a different goal. Start a new one so the people you have found for &ldquo;
          {intent.who}&rdquo; stay in their own list?
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" loading={busy} onClick={() => void startNew()}>
            Start a new goal
          </Button>
          <Button size="sm" variant="quiet" disabled={busy} onClick={() => void keep()}>
            Keep it in this goal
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

/** What the person asked for, with a way to change it and search again. */
export function MeetBrief({
  goal,
  editing,
  onEditingChange,
}: {
  goal: Goal | undefined;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
}) {
  const setEditing = onEditingChange;
  const intent = intentFrom(goal?.intent);
  return (
    <section id="meet-brief" className="rounded-md border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-serif text-xl text-ink">Your search</h2>
        {goal && !editing ? (
          <Button size="xs" variant="quiet" onClick={() => setEditing(true)}>
            Edit
          </Button>
        ) : null}
      </div>
      <div className="mt-4">
        {goal && editing ? (
          <BriefForm goal={goal} intent={intent} onDone={() => setEditing(false)} />
        ) : (
          <dl className="grid gap-3">
            <Row label="Who">{intent.who}</Row>
            <Row label="Why">{intent.why ?? ""}</Row>
            <Row label="Where">{intent.where?.join(", ") ?? ""}</Row>
            <Row label="Leave out">{intent.leave_out?.join(", ") ?? ""}</Row>
          </dl>
        )}
      </div>
    </section>
  );
}
