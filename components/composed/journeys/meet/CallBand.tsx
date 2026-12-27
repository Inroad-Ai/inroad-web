"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import type { CallMeeting, CallPerson } from "@/lib/api-client/meet-calls-pending";
import { callIsOver, callTime } from "@/lib/data/conversations";
import { clockTime, dateTile } from "@/lib/data/calls";
import { safeHref } from "@/lib/safe-href";

import { CallPractiseDialog } from "./CallPractiseDialog";

/** The blue band: the date, who, how long, and what to press. */
export function CallBand({ person, meeting }: { person: CallPerson; meeting: CallMeeting }) {
  const [practising, setPractising] = useState(false);
  const tile = dateTile(meeting.starts_at);
  const over = meeting.status === "planned" && callIsOver(meeting);
  const join = safeHref(meeting.link);
  const who = [person.title, person.org].filter(Boolean).join(", ");
  const when = [clockTime(meeting.starts_at), `${meeting.duration_minutes} minutes`, meeting.place]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-card border border-accent-line/60 bg-gradient-to-br from-accent-subtle/60 via-paper to-paper px-5 py-4">
      {tile ? (
        <p
          aria-label={callTime(meeting.starts_at)}
          role="img"
          className="w-16 shrink-0 overflow-hidden rounded-card border border-accent-line/60 bg-paper pb-1 text-center"
        >
          <span className="block bg-accent py-0.5 text-xs font-sans-semibold text-on-ink">
            {tile.month}
          </span>
          <span className="block text-2xl font-sans-semibold text-ink">{tile.day}</span>
          <span className="block text-xs text-ink-muted">{tile.weekday}</span>
        </p>
      ) : null}
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="break-words text-xl font-sans-semibold text-ink">{person.name}</h2>
        <p className="text-base text-ink-muted">{[who, when].filter(Boolean).join(". ")}</p>
        {join ? (
          <TextLink href={join} external className="text-sm">
            Join the call
          </TextLink>
        ) : null}
        {over ? (
          <p className="mt-1 text-sm text-ink">The time of this call has passed. How did it go?</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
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
        {over ? (
          <Button href={`/conversations/${person.id}/after`} className="max-sm:h-11">
            After the call
          </Button>
        ) : null}
      </div>
      {meeting.prep ? (
        <CallPractiseDialog
          open={practising}
          prep={meeting.prep}
          onClose={() => setPractising(false)}
        />
      ) : null}
    </section>
  );
}
