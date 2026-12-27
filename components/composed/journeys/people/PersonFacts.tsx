import type { ReactNode } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useNeverContact } from "@/lib/data/do-not-contact";
import { wayIn, hostOf } from "@/lib/data/meet-people-view";
import { safeHref } from "@/lib/safe-href";

import { bestWay, whereItIs } from "./meet-row";

interface Fact {
  label: string;
  value: ReactNode;
  /** Where it comes from. */
  from?: ReactNode;
}

const page = (url: string | null | undefined) => {
  const href = safeHref(url);
  return href ? (
    <TextLink href={href} external>
      {hostOf(href)}
    </TextLink>
  ) : null;
};

/** What we know, one row each, with where it comes from. */
export function PersonFacts({ person }: { person: MeetPerson }) {
  const never = useNeverContact();
  const way = wayIn(person);
  const named = page(person.sources?.[0]?.url);
  const talk = person.open_to_talk;

  let address: ReactNode = null;
  if (way.kind === "email") {
    address = (
      <span className="flex flex-wrap items-center gap-2">
        {never.blocked(way.value) ? (
          <span>{way.value} (never contact)</span>
        ) : (
          <TextLink href={`mailto:${way.value}`} className="break-all">
            {way.value}
          </TextLink>
        )}
        <EmailStatusBadge status={way.status} provider={way.provider} />
      </span>
    );
  } else if (way.kind === "profile") {
    address = (
      <TextLink href={way.url} external>
        {way.label}
      </TextLink>
    );
  }

  const facts: Fact[] = [
    ...(person.title ? [{ label: "Role", value: person.title, from: named }] : []),
    ...(person.org ? [{ label: "Works at", value: person.org, from: named }] : []),
    ...(person.place ? [{ label: "Based in", value: person.place, from: named }] : []),
    {
      label: "Open to talk",
      value: talk ? "Says so" : "Not known",
      from: talk ? page(talk.source_url) : null,
    },
    { label: "Best way", value: bestWay(person), from: address },
    { label: "Where it is", value: whereItIs(person).label },
  ];

  return (
    <section>
      <h3 className="font-sans-semibold text-ink">Facts</h3>
      <dl className="mt-2 divide-y divide-line text-sm">
        {facts.map((fact) => (
          <div key={fact.label} className="grid grid-cols-label-value-wide gap-3 py-2.5">
            <dt className="text-ink-muted">{fact.label}</dt>
            <dd className="min-w-0 break-words text-ink">
              {fact.value}
              {fact.from ? <div className="text-xs text-ink-muted">{fact.from}</div> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
