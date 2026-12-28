"use client";

import { useState } from "react";

import { CallCard } from "@/components/composed/call/CallCard";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { timeZoneName, toLocalInput, toUtc } from "@/lib/data/conversations";
import { bookCall, cancelCall } from "@/lib/data/founder-calls";
import type { Meeting } from "@/lib/founder/calls-api";

/** Enter, move or cancel the time of the call. */
export function BookCall({
  goalId,
  personId,
  meeting,
  onDone,
}: {
  goalId: string;
  personId: string;
  meeting: Meeting | null;
  onDone?: () => void;
}) {
  const [when, setWhen] = useState(() => toLocalInput(meeting?.starts_at));
  const [minutes, setMinutes] = useState(String(meeting?.duration_minutes ?? 30));
  const [link, setLink] = useState(meeting?.link ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await work();
      onDone?.();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    const starts_at = toUtc(when);
    if (!starts_at) return setError("Pick a date and time.");
    void run(() =>
      bookCall(goalId, personId, {
        starts_at,
        duration_minutes: Number(minutes) || 30,
        link: link.trim() || null,
      }),
    );
  }

  return (
    <CallCard title={meeting ? "Move the call" : "When is the call?"}>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date and time" htmlFor="call-when" hint={`Times are in ${timeZoneName()}.`}>
            <Input
              id="call-when"
              type="datetime-local"
              required
              value={when}
              onChange={(event) => setWhen(event.target.value)}
            />
          </Field>
          <Field label="Minutes" htmlFor="call-minutes">
            <Input
              id="call-minutes"
              type="number"
              min={5}
              max={480}
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
          </Field>
        </div>
        <Field label="Call link (optional)" htmlFor="call-link">
          <Input
            id="call-link"
            type="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="max-sm:h-11" loading={busy}>
            Save the time
          </Button>
          {meeting ? (
            <>
              <Button
                type="button"
                variant="ghost"
                className="max-sm:h-11"
                disabled={busy}
                onClick={() => void run(() => cancelCall(goalId, personId))}
              >
                Cancel the call
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="max-sm:h-11"
                disabled={busy}
                onClick={onDone}
              >
                Keep it
              </Button>
            </>
          ) : null}
        </div>
        {error ? <Notice>{error}</Notice> : null}
      </form>
    </CallCard>
  );
}
