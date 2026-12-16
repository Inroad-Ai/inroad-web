"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { EMAIL_STATUS_LABEL, hostOf, seenOn, wayIn } from "@/lib/data/meet-people-view";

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
  return <p className="text-sm text-ink-muted">No email found</p>;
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
          {person.fit != null ? <Badge tone="teal">Fit {person.fit}</Badge> : null}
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
                  <q className="mt-1 block text-ink">{source.quote}</q>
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
