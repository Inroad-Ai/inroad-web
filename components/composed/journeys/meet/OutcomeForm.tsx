"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import type { CallPerson, CallPromise } from "@/lib/api-client/meet-calls-pending";
import { summarise } from "@/lib/data/call-actions";
import { outcomeBody } from "@/lib/data/calls";
import { firstName, MAX_NOTES } from "@/lib/data/conversations";
import { actionError, saveCallOutcome } from "@/lib/data/meet-people";

import { CallCard } from "./CallCard";
import { PromiseRows, type Row } from "./PromiseRows";

/** How did it go: her notes, what we suggest from them, and her yes. */
export function OutcomeForm({
  person,
  goalId,
  onClose,
}: {
  person: CallPerson;
  goalId: string;
  /** Leaves the form, after a save or on Cancel. */
  onClose: () => void;
}) {
  const meeting = person.meeting;
  const editing = meeting?.status === "done";
  const [notes, setNotes] = useState(meeting?.notes ?? "");
  const [rows, setRows] = useState<Row[]>(() =>
    (meeting?.promises ?? []).map((promise, key) => ({ ...promise, key })),
  );
  const [nextStep, setNextStep] = useState(meeting?.next_step ?? "");
  const [quote, setQuote] = useState(meeting?.quote ?? null);
  const [remember, setRemember] = useState(meeting?.remember ?? []);
  const [busy, setBusy] = useState<"suggest" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const first = firstName(person.name);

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
      const summary = await summarise(goalId, person.id, notes.trim());
      setRows((now) => {
        const have = new Set(now.map((row) => row.text.toLowerCase()));
        const start = Math.max(-1, ...now.map((row) => row.key)) + 1;
        const added = summary.promises
          .filter((promise: CallPromise) => !have.has(promise.text.toLowerCase()))
          .map((promise, i) => ({ ...promise, key: start + i }));
        return [...now, ...added];
      });
      // Her own words stay; a suggestion only fills an empty box.
      if (summary.next_step) setNextStep((now) => now || (summary.next_step ?? ""));
      if (summary.quote) setQuote(summary.quote);
      if (summary.remember.length) setRemember(summary.remember);
      setNote("Check these and change what is wrong. Nothing is saved yet.");
    });

  const save = () =>
    run("save", async () => {
      await saveCallOutcome(
        goalId,
        person.id,
        outcomeBody({ notes, promises: rows, nextStep, quote, remember }),
      );
      onClose();
    });

  return (
    <div className="mx-auto grid w-full max-w-reading gap-4">
      <CallCard title={`How did it go with ${person.name}?`}>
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
        <Button
          type="button"
          variant="quiet"
          className="border-solid mt-3 max-sm:h-11"
          loading={busy === "suggest"}
          disabled={!notes.trim() || busy !== null}
          onClick={() => void suggest()}
        >
          Suggest what was promised
        </Button>
      </CallCard>
      <CallCard title="Promises">
        <PromiseRows
          rows={rows}
          name={first}
          days={person.answer !== undefined}
          onChange={setRows}
        />
      </CallCard>
      <Field label="Next step (optional)" htmlFor="next-step">
        <Input
          id="next-step"
          value={nextStep}
          onChange={(event) => setNextStep(event.target.value)}
        />
      </Field>
      {quote || remember.length ? (
        <CallCard title="Worth keeping">
          <ul className="divide-y divide-line text-sm">
            {quote ? (
              <li className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1 break-words text-ink">
                  {first} said: “{quote}”
                </span>
                <Button type="button" size="xs" variant="ghost" onClick={() => setQuote(null)}>
                  Leave it out
                </Button>
              </li>
            ) : null}
            {remember.map((item) => (
              <li key={item.title} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1 break-words">
                  <span className="block font-sans-semibold text-ink">{item.title}</span>
                  <span className="block text-ink-muted">{item.detail}</span>
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => setRemember((now) => now.filter((other) => other !== item))}
                >
                  Leave it out
                </Button>
              </li>
            ))}
          </ul>
        </CallCard>
      ) : null}
      {error ? <Notice boxed>{error}</Notice> : null}
      {note ? <Notice tone="neutral">{note}</Notice> : null}
      <div className="flex gap-2">
        <Button
          type="button"
          className="max-sm:h-11"
          loading={busy === "save"}
          disabled={!notes.trim() || busy !== null}
          onClick={() => void save()}
        >
          Confirm and save
        </Button>
        {editing ? (
          <Button
            type="button"
            variant="ghost"
            className="max-sm:h-11"
            disabled={busy !== null}
            onClick={onClose}
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </div>
  );
}
