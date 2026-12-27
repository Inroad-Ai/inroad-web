"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { callTime, timeZoneName, toLocalInput, toUtc } from "@/lib/data/conversations";
import { actionError, bookCall, cancelCall } from "@/lib/data/meet-people";

/** Enter, move or cancel the time of a call. She types her own time; the API keeps UTC. */
export function CallTime({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const meeting = person.meeting;
  const planned = meeting?.status === "planned";
  const [when, setWhen] = useState(() => toLocalInput(meeting?.starts_at));
  const [minutes, setMinutes] = useState(String(meeting?.duration_minutes ?? 30));
  const [place, setPlace] = useState(meeting?.place ?? "");
  const [link, setLink] = useState(meeting?.link ?? "");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (meeting?.status === "done") return null;

  async function run(work: () => Promise<void>, done: string) {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await work();
      setNote(done);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  function save() {
    const starts_at = toUtc(when);
    if (!starts_at) return setError("Pick a date and time.");
    void run(
      () =>
        bookCall(goalId, person.id, {
          starts_at,
          duration_minutes: Number(minutes) || 30,
          place: place.trim() || null,
          link: link.trim() || null,
        }),
      "Saved.",
    );
  }

  return (
    <Panel title={planned ? "Your call" : "Book a call"}>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        {planned && meeting ? (
          <p className="text-sm text-ink">{callTime(meeting.starts_at)}</p>
        ) : null}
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
          <Field label="Place (optional)" htmlFor="call-place">
            <Input
              id="call-place"
              value={place}
              onChange={(event) => setPlace(event.target.value)}
            />
          </Field>
          <Field label="Call link (optional)" htmlFor="call-link">
            <Input
              id="call-link"
              type="url"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="sm" loading={busy}>
            {planned ? "Move the call" : "Save the time"}
          </Button>
          {planned && !confirming ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => setConfirming(true)}
            >
              Cancel the call
            </Button>
          ) : null}
          {planned && confirming ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="quiet"
                disabled={busy}
                onClick={() => void run(() => cancelCall(goalId, person.id), "Call cancelled.")}
              >
                Yes, cancel it
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Keep it
              </Button>
            </>
          ) : null}
        </div>
        {error ? <Notice>{error}</Notice> : null}
        {note ? <Notice tone="neutral">{note}</Notice> : null}
      </form>
    </Panel>
  );
}
