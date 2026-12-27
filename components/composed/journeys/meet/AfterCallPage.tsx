"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Textarea } from "@/components/ui/Textarea";
import type { MeetPerson, Promised } from "@/lib/api-client/meet-people";
import { MAX_NOTES } from "@/lib/data/conversations";
import { actionError, saveCallOutcome, suggestPromises } from "@/lib/data/meet-people";

import { MeetGate } from "./MeetGate";
import { PersonGate } from "./PersonGate";

type Row = Promised & { key: number };

function Body({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const meeting = person.meeting;
  const [notes, setNotes] = useState(meeting?.notes ?? "");
  const [rows, setRows] = useState<Row[]>(() =>
    (meeting?.promises ?? []).map((promise, key) => ({ ...promise, key })),
  );
  const [nextStep, setNextStep] = useState(meeting?.next_step ?? "");
  const [busy, setBusy] = useState<"suggest" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (!meeting) {
    return (
      <EmptyBlock
        title="No call booked yet"
        action={
          <Button href={`/conversations/${person.id}`} size="sm">
            Add the time
          </Button>
        }
      >
        Add the time of the call first.
      </EmptyBlock>
    );
  }

  const nextKey = () => Math.max(-1, ...rows.map((row) => row.key)) + 1;
  const change = (key: number, patch: Partial<Promised>) =>
    setRows((now) => now.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  async function run(kind: "suggest" | "save", work: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    setNote(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(null);
    }
  }

  const suggest = () =>
    run("suggest", async () => {
      const summary = await suggestPromises(goalId, person.id, notes.trim());
      setRows((now) => {
        const have = new Set(now.map((row) => row.text.toLowerCase()));
        const start = Math.max(-1, ...now.map((row) => row.key)) + 1;
        const added = summary.promises
          .filter((text) => !have.has(text.toLowerCase()))
          .map((text, i) => ({ text, done: false, key: start + i }));
        return [...now, ...added];
      });
      // Her own words stay; a suggestion only fills an empty box.
      if (summary.next_step) setNextStep((now) => now || (summary.next_step ?? ""));
      setNote("Check these and change what is wrong. Nothing is saved yet.");
    });

  const save = () =>
    run("save", async () => {
      await saveCallOutcome(goalId, person.id, {
        notes: notes.trim(),
        promises: rows
          .map(({ text, done }) => ({ text: text.trim(), done }))
          .filter((promise) => promise.text),
        next_step: nextStep.trim() || null,
      });
      setNote("Saved. They are now under Met.");
    });

  return (
    <div className="grid max-w-3xl gap-4">
      <Panel title={`How did it go with ${person.name}?`}>
        <Field
          label="Your notes"
          htmlFor="call-notes"
          hint="Only you see these. They are never used in a message to somebody else."
        >
          <Textarea
            id="call-notes"
            maxLength={MAX_NOTES}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </Field>
        <div className="mt-3">
          <Button
            size="sm"
            variant="quiet"
            loading={busy === "suggest"}
            disabled={!notes.trim() || busy !== null}
            onClick={() => void suggest()}
          >
            Suggest what I promised
          </Button>
        </div>
      </Panel>
      <Panel title="What you promised">
        {rows.length ? (
          <ul className="grid gap-2">
            {rows.map((row, index) => (
              <li key={row.key} className="flex items-center gap-2">
                <Checkbox
                  aria-label={`Promise ${index + 1} is done`}
                  checked={row.done}
                  onChange={(event) => change(row.key, { done: event.target.checked })}
                />
                <Input
                  aria-label={`Promise ${index + 1}`}
                  value={row.text}
                  onChange={(event) => change(row.key, { text: event.target.value })}
                />
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => setRows((now) => now.filter((other) => other.key !== row.key))}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">Nothing yet.</p>
        )}
        <div className="mt-3">
          <Button
            size="xs"
            variant="quiet"
            onClick={() => setRows((now) => [...now, { text: "", done: false, key: nextKey() }])}
          >
            Add a promise
          </Button>
        </div>
      </Panel>
      <Field label="Next step (optional)" htmlFor="next-step">
        <Input
          id="next-step"
          value={nextStep}
          onChange={(event) => setNextStep(event.target.value)}
        />
      </Field>
      {error ? <Notice boxed>{error}</Notice> : null}
      {note ? <Notice tone="neutral">{note}</Notice> : null}
      <div>
        <Button
          size="sm"
          loading={busy === "save"}
          disabled={!notes.trim() || busy !== null}
          onClick={() => void save()}
        >
          Confirm and save
        </Button>
      </div>
    </div>
  );
}

export function AfterCallPage() {
  const { personId } = useParams<{ personId: string }>();
  return (
    <Screen>
      <PageHeader
        title="After the call"
        actions={
          <Button href="/conversations" variant="quiet" size="sm">
            Back
          </Button>
        }
      />
      <MeetGate>
        {(goal) => (
          <PersonGate goalId={goal.id} personId={personId}>
            {(person) => <Body key={person.id} person={person} goalId={goal.id} />}
          </PersonGate>
        )}
      </MeetGate>
    </Screen>
  );
}
