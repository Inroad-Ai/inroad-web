"use client";

import { useState } from "react";

import { PractiseDialog } from "@/components/composed/call/PractiseDialog";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import { clockTime, dateTile } from "@/lib/data/calls";
import { callIsOver, callTime } from "@/lib/data/conversations";
import type { FounderCall, Meeting } from "@/lib/founder/calls-api";
import { safeHref } from "@/lib/safe-href";

/** The blue band: the date, who, how long, and what to press. */
export function PrepBand({
  call,
  meeting,
  doneHref,
  onMove,
}: {
  call: FounderCall;
  meeting: Meeting;
  doneHref: string;
  onMove: () => void;
}) {
  const [practising, setPractising] = useState(false);
  const tile = dateTile(meeting.starts_at);
  const planned = meeting.status === "planned";
  const over = planned && callIsOver(meeting);
  const join = safeHref(meeting.link);
  const who = [call.title, call.company].filter(Boolean).join(", ");
  const when = `${clockTime(meeting.starts_at)}, ${meeting.duration_minutes} minutes`;

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-card border border-accent-line/60 bg-gradient-to-br from-accent-subtle/60 via-paper to-paper p-4 sm:px-5">
      {tile ? (
        <p
          role="img"
          aria-label={callTime(meeting.starts_at)}
          className="w-16 shrink-0 overflow-hidden rounded-card border border-accent-line/60 bg-paper pb-1 text-center"
        >
          <span className="block bg-accent py-0.5 text-xs font-sans-semibold text-on-ink">
            {tile.month}
          </span>
          <span className="block text-2xl font-sans-semibold text-ink">{tile.day}</span>
          <span className="block text-xs text-ink-muted">{tile.weekday}</span>
        </p>
      ) : null}
      <div className="min-w-0 flex-1 sm:basis-56">
        <h2 className="break-words text-xl font-sans-semibold text-ink">{call.name}</h2>
        <p className="break-words text-base text-ink-muted">
          {[who, when].filter(Boolean).join(". ")}
        </p>
        <p className="flex flex-wrap items-center gap-x-4 text-sm">
          {join ? (
            <TextLink href={join} external>
              Join the call
            </TextLink>
          ) : null}
          {planned ? (
            <button
              type="button"
              className="min-h-8 font-sans-medium text-accent-hover underline decoration-accent-line underline-offset-4 max-sm:min-h-11"
              onClick={onMove}
            >
              Move or cancel
            </button>
          ) : null}
        </p>
        {over ? (
          <p className="text-sm text-ink">The time of this call has passed. How did it go?</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2 max-sm:w-full">
        {meeting.prep ? (
          <Button
            type="button"
            variant="quiet"
            className="border-solid max-sm:h-11"
            icon={<Ic n="mic" />}
            onClick={() => setPractising(true)}
          >
            Practise out loud
          </Button>
        ) : null}
        <Button href={doneHref} className="max-sm:h-11" icon={<Ic n="pen" />}>
          Write my notes
        </Button>
      </div>
      {meeting.prep ? (
        <PractiseDialog
          open={practising}
          prep={meeting.prep}
          onClose={() => setPractising(false)}
        />
      ) : null}
    </section>
  );
}
