"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import {
  EMAIL_STATUS_LABEL,
  FIT_RESULT_LABEL,
  NO_WAY_IN,
  fitRows,
  fitSource,
  hostOf,
  seenOn,
  wayIn,
  type FitResult,
} from "@/lib/data/meet-people-view";

function WayIn({ person }: { person: MeetPerson }) {
  const way = wayIn(person);
  if (way.kind === "email") {
    const trusted = way.status === "published" || way.status === "verified";
    return (
      <p className="text-sm text-ink">
        <TextLink href={`mailto:${way.value}`}>{way.value}</TextLink>{" "}
        <Badge tone={trusted ? "success" : "warning"}>
          {EMAIL_STATUS_LABEL[way.status] ?? way.status}
        </Badge>
      </p>
    );
  }
  if (way.kind === "profile") {
    return (
      <p className="text-sm text-ink">
        <TextLink href={way.url} external>
          {way.label}
        </TextLink>
      </p>
    );
  }
  return <p className="text-sm text-ink-muted">{NO_WAY_IN}</p>;
}

/** Tick, half, question mark or cross, with the words for screen readers. */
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
    <span className="inline-flex w-5 justify-center text-ink">
      {mark}
      <span className="sr-only">{FIT_RESULT_LABEL[result]}</span>
    </span>
  );
}

/** The Fit badge as a button: it opens the checks that make up the score. */
function FitButton({ person }: { person: MeetPerson }) {
  const [open, setOpen] = useState(false);
  const rows = fitRows(person);
  const source = fitSource(person);
  const title = `Why Fit ${person.fit}`;
  if (!rows.length) return <Badge tone="teal">Fit {person.fit}</Badge>;
  return (
    <>
      <Button variant="quiet" size="xs" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Fit {person.fit}
      </Button>
      <Drawer open={open} onClose={() => setOpen(false)} label={title} side="right">
        <div className="grid gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl text-ink">{title}</h2>
            <Button variant="quiet" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
          <ul className="divide-y divide-line rounded-md border border-line">
            {rows.map((row) => (
              <li key={row.criterion} className="flex items-start gap-3 px-4 py-3 text-sm">
                <FitMark result={row.result} />
                <div className="flex-1">
                  <p className="font-sans-semibold text-ink">{row.criterion}</p>
                  <p className="text-ink-muted">{row.evidence}</p>
                </div>
                <p className="text-ink">{row.points}</p>
              </li>
            ))}
          </ul>
          {source ? <p className="text-sm text-ink-muted">Based on {source}</p> : null}
        </div>
      </Drawer>
    </>
  );
}

/** One person: who they are, why they fit, the pages that name them, and the way in. */
export function MeetPersonCard({
  person,
  detail = false,
}: {
  person: MeetPerson;
  detail?: boolean;
}) {
  const role = [person.title, person.org].filter(Boolean).join(", ");
  const sources = detail ? (person.sources ?? []) : (person.sources ?? []).slice(0, 2);
  return (
    <li className="flex flex-wrap items-start gap-3 px-4 py-4">
      <Avatar name={person.name} />
      <div className="min-w-[14rem] flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {detail ? (
            <p className="font-sans-semibold text-ink">{person.name}</p>
          ) : (
            <Link
              href={`/contacts/${person.id}`}
              className="font-sans-semibold text-ink underline-offset-4 hover:underline"
            >
              {person.name}
            </Link>
          )}
          {person.fit != null ? <FitButton person={person} /> : null}
          {person.is_new ? <Badge tone="amber">New</Badge> : null}
        </div>
        {role ? <p className="text-sm text-ink">{role}</p> : null}
        {person.place ? <p className="text-sm text-ink-muted">{person.place}</p> : null}
        {person.why ? <p className="mt-2 text-sm text-ink">{person.why}</p> : null}
        {sources.length ? (
          <ul className="mt-2 grid gap-2" aria-label={`Where ${person.name} is named`}>
            {sources.map((source) => {
              const date = seenOn(source.seen_at);
              return (
                <li key={source.url} className="text-sm text-ink-muted">
                  <TextLink href={source.url} external>
                    {hostOf(source.url)}
                  </TextLink>
                  {date ? ` · read ${date}` : ""}
                  <q className={`mt-1 block text-ink ${detail ? "" : "line-clamp-3"}`}>
                    {source.quote}
                  </q>
                </li>
              );
            })}
          </ul>
        ) : null}
        <div className="mt-2">
          <WayIn person={person} />
        </div>
      </div>
    </li>
  );
}
