"use client";

import { Button } from "@/components/ui/Button";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";

/** A new search asked for while one is running: only one can run for a goal,
 * so the person says what happens to it. Nothing is saved until they do. */
export function RunningChoice({
  running,
  busy,
  onStop,
  onWait,
}: {
  running: MeetPeopleRun;
  busy: boolean;
  onStop: (keep: boolean) => void;
  onWait: () => void;
}) {
  const who = running.intent?.who;
  return (
    <div className="grid gap-3" role="group" aria-label="A search is running">
      <p className="text-sm text-ink">
        A search{who ? <> for &ldquo;{who}&rdquo;</> : null} is still running. Stop it to start this
        one.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={busy} onClick={() => onStop(true)}>
          Stop it, keep its people, search
        </Button>
        <Button
          size="sm"
          className="border-solid"
          variant="quiet"
          disabled={busy}
          onClick={() => onStop(false)}
        >
          Stop it, discard, search
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={onWait}>
          Let it finish
        </Button>
      </div>
      {busy ? (
        <p role="status" className="text-xs text-ink-muted">
          Stopping the current search. This takes a few seconds.
        </p>
      ) : null}
    </div>
  );
}
