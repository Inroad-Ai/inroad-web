"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { FindEmail } from "./FindEmail";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, setContacted, setNotRelevant } from "@/lib/data/meet-people";
import {
  EMAIL_STATUS_LABEL,
  FIT_BAND_LABEL,
  FIT_RESULT_LABEL,
  NO_FIT_DETAILS,
  NO_WAY_IN,
  cleanQuote,
  fitBand,
  fitRows,
  hostOf,
  isInTouch,
  isNotRelevant,
  seenOn,
  sourceOf,
  wayIn,
  type FitBand,
  type FitResult,
} from "@/lib/data/meet-people-view";

const BAND_TONE: Record<FitBand, BadgeTone> = {
  strong: "success",
  good: "teal",
  possible: "neutral",
};

function WayIn({ person, goalId }: { person: MeetPerson; goalId?: string }) {
  const way = wayIn(person);
  const look = goalId ? <FindEmail goalId={goalId} personId={person.id} /> : null;
  if (way.kind === "email") {
    const trusted = way.status === "published" || way.status === "verified";
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
        <Ic n="mail" size="s" />
        <TextLink href={`mailto:${way.value}`}>{way.value}</TextLink>
        <Badge tone={trusted ? "success" : "warning"}>
          {EMAIL_STATUS_LABEL[way.status] ?? way.status}
        </Badge>
      </p>
    );
  }
  if (way.kind === "profile") {
    return (
      <div className="grid gap-2">
        <p className="text-sm text-ink">
          <TextLink href={way.url} external>
            {way.label}
          </TextLink>
        </p>
        {look}
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <p className="text-sm text-ink-muted">{NO_WAY_IN}</p>
      {look}
    </div>
  );
}

function FitMark({ result }: { result: FitResult }) {
  const mark =
    result === "match" ? (
      <Ic n="check" size="s" />
    ) : result === "no" ? (
      <Ic n="x" size="s" />
    ) : (
      <span aria-hidden="true" className="font-sans-semibold">
        {result === "partial" ? "½" : "?"}
      </span>
    );
  return (
    <span className="inline-flex w-4 justify-center text-ink">
      {mark}
      <span className="sr-only">{FIT_RESULT_LABEL[result]}</span>
    </span>
  );
}

/** The three questions behind the score, answered in one line each. Open by
 * default in the detail view; one tap away in a list. */
function FitChecks({ person, open }: { person: MeetPerson; open: boolean }) {
  const rows = fitRows(person);
  if (!rows.length) {
    return person.fit != null ? <p className="text-sm text-ink-muted">{NO_FIT_DETAILS}</p> : null;
  }
  return (
    <details open={open} className="group rounded-md border border-line bg-surface">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-4 py-3 text-sm">
        <span className="font-sans-semibold text-ink">Why this fit</span>
        <span className="flex flex-wrap gap-1.5">
          {rows.map((row) => (
            <span
              key={row.criterion}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-muted"
            >
              <FitMark result={row.result} />
              {row.criterion}: {FIT_RESULT_LABEL[row.result]}
            </span>
          ))}
        </span>
        <span className="ml-auto text-xs text-ink-faint group-open:hidden">Show details</span>
        <span className="ml-auto hidden text-xs text-ink-faint group-open:inline">Hide</span>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {rows.map((row) => (
          <li key={row.criterion} className="flex items-start gap-3 px-4 py-3 text-sm">
            <FitMark result={row.result} />
            <div className="min-w-0 flex-1">
              <p className="font-sans-semibold text-ink">{row.criterion}</p>
              <p className="text-ink-muted">{row.evidence}</p>
            </div>
            <p className="tabular-nums text-ink-muted">{row.points} pts</p>
          </li>
        ))}
        <li className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-ink-muted">Fit score</span>
          <span className="font-sans-semibold tabular-nums text-ink">{person.fit} of 100</span>
        </li>
      </ul>
    </details>
  );
}

function Actions({ person, goalId }: { person: MeetPerson; goalId: string | undefined }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turnedDown = isNotRelevant(person);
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
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {!turnedDown ? (
          <Button href={`/messages/new?person=${person.id}`} size="xs">
            {isInTouch(person) ? "Open conversation" : "Write to them"}
          </Button>
        ) : null}
        {goalId && !turnedDown && !isInTouch(person) ? (
          <Button
            size="xs"
            variant="quiet"
            disabled={busy}
            onClick={() => run(() => setContacted(goalId, person.id))}
          >
            Mark as contacted
          </Button>
        ) : null}
        {goalId ? (
          <Button
            size="xs"
            variant="ghost"
            disabled={busy}
            onClick={() => run(() => setNotRelevant(goalId, person.id, !turnedDown))}
          >
            {turnedDown ? "Bring back" : "Not relevant"}
          </Button>
        ) : null}
      </div>
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </div>
  );
}

/** One person: who they are, why they fit in plain words, the page that names
 * them, how to reach them, and what to do next. */
export function MeetPersonCard({
  person,
  goalId,
  detail = false,
}: {
  person: MeetPerson;
  goalId?: string;
  detail?: boolean;
}) {
  const role = [person.title, person.org].filter(Boolean).join(" at ");
  const sources = detail ? (person.sources ?? []) : (person.sources ?? []).slice(0, 1);
  const band = fitBand(person.fit);
  const turnedDown = isNotRelevant(person);
  return (
    <li className={`px-5 py-6 sm:px-6 ${turnedDown ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-4">
        <Avatar name={person.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {detail ? (
              <p className="text-lg font-sans-semibold text-ink">{person.name}</p>
            ) : (
              <Link
                href={`/contacts/${person.id}`}
                className="text-base font-sans-semibold text-ink underline-offset-4 hover:underline"
              >
                {person.name}
              </Link>
            )}
            {person.is_new ? <Badge tone="amber">New</Badge> : null}
            {isInTouch(person) ? <Badge tone="teal">In touch</Badge> : null}
            {turnedDown ? <Badge tone="neutral">Not relevant</Badge> : null}
          </div>
          {role ? <p className="mt-0.5 text-sm text-ink">{role}</p> : null}
          <p className="text-sm text-ink-muted">
            {[person.place, sourceOf(person) === "github" ? "Found on GitHub" : "Found on the web"]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {band && person.fit != null ? (
          <div className="shrink-0 text-right">
            <Badge tone={BAND_TONE[band]}>{FIT_BAND_LABEL[band]}</Badge>
            <p className="mt-1 text-xs tabular-nums text-ink-faint">Fit {person.fit} of 100</p>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 sm:pl-14">
        {person.why ? <p className="text-sm leading-relaxed text-ink">{person.why}</p> : null}
        <FitChecks person={person} open={detail} />
        {sources.length ? (
          <ul className="grid gap-3" aria-label={`Where ${person.name} is named`}>
            {sources.map((source) => {
              const date = seenOn(source.seen_at);
              const quote = cleanQuote(source.quote, person.name);
              return (
                <li key={source.url} className="text-sm text-ink-muted">
                  <p>
                    Named on{" "}
                    <TextLink href={source.url} external>
                      {hostOf(source.url)}
                    </TextLink>
                    {date ? ` · read ${date}` : ""}
                  </p>
                  {quote ? (
                    <q
                      className={`mt-1 block border-l-2 border-line pl-3 text-ink ${
                        detail ? "" : "line-clamp-2"
                      }`}
                    >
                      {quote}
                    </q>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
        <WayIn person={person} goalId={goalId} />
        <Actions person={person} goalId={goalId} />
      </div>
    </li>
  );
}
