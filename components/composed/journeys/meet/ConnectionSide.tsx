"use client";

import Link from "next/link";
import { useState } from "react";

import { EmailRuleBlock } from "@/components/composed/journeys/people/EmailRuleBlock";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { isSetAside } from "@/lib/api-client/meet-introduction-pending";
import type { Connections, MeetPerson } from "@/lib/api-client/meet-people";
import { countOfPeople, firstNameOf } from "@/lib/data/connections-view";
import { usableEmail, type Finder } from "@/lib/data/email-rule";
import { conversationOf, isInTouch, isNotRelevant } from "@/lib/data/meet-people-view";
import { safeHref } from "@/lib/safe-href";

import { AskIntroDialog } from "./AskIntroDialog";

type Path = Connections["paths"][number];

export interface Chosen {
  id: string;
  name: string;
  title?: string | null;
  org?: string | null;
  /** What they share, in one line. Absent when nothing is shared. */
  text?: string | null;
}

const TALL = "max-sm:h-11";

const hasTalked = (person: MeetPerson): boolean =>
  isInTouch(person) || !["none", "written"].includes(conversationOf(person));

/** The one thing to do now, by where this person stands. */
function MainAction({
  id,
  person,
  goalId,
  finders,
}: {
  id: string;
  person: MeetPerson | undefined;
  goalId: string;
  finders: Finder[] | null;
}) {
  if (!person || isNotRelevant(person)) {
    return (
      <Button href={`/contacts/${id}`} variant="quiet" className={`border-solid ${TALL}`}>
        Open their page
      </Button>
    );
  }
  if (isSetAside(person)) {
    return (
      <Button href={`/conversations/${id}`} variant="quiet" className={`border-solid ${TALL}`}>
        Set to not now
      </Button>
    );
  }
  const message = `/messages/new?person=${id}`;
  if (conversationOf(person) === "written") {
    return (
      <Button href={message} className={TALL} icon={<Ic n="mail" size="s" />}>
        Read the message
      </Button>
    );
  }
  if (hasTalked(person)) {
    return (
      <Button href={`/conversations/${id}`} className={TALL}>
        Open the conversation
      </Button>
    );
  }
  if (usableEmail(person)) {
    return (
      <Button href={message} className={TALL} icon={<Ic n="mail" size="s" />}>
        Write to them
      </Button>
    );
  }
  return <EmailRuleBlock person={person} goalId={goalId} finders={finders} />;
}

/** Through someone she met, and writing herself: only the ways that exist. */
function Ways({
  chosen,
  person,
  path,
}: {
  chosen: Chosen;
  person: MeetPerson | undefined;
  path: Path | undefined;
}) {
  const [asking, setAsking] = useState(false);
  const first = firstNameOf(chosen.name);
  const direct =
    person &&
    !isNotRelevant(person) &&
    !isSetAside(person) &&
    !hasTalked(person) &&
    (conversationOf(person) === "written" || usableEmail(person))
      ? person
      : null;
  if (!path && !direct) return null;
  const href = path ? safeHref(path.source_url) : null;
  const quote = direct?.open_to_talk?.quote;
  return (
    <Panel title={`${path && direct ? "Two ways" : "One way"} to reach ${first}`}>
      <ol className="grid gap-3">
        {path ? (
          <li className="rounded-card border border-accent bg-accent-subtle/40 p-4">
            <p className="text-sm font-sans-semibold text-ink">
              Ask {firstNameOf(path.via_name)} to introduce you
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {path.via_name} and {path.to_name} are on the same event page.{" "}
              {href ? (
                <TextLink href={href} external>
                  See the page
                </TextLink>
              ) : null}
            </p>
            <Button
              type="button"
              size="sm"
              className={`mt-3 ${TALL}`}
              onClick={() => setAsking(true)}
            >
              Ask {firstNameOf(path.via_name)}
            </Button>
          </li>
        ) : null}
        {direct ? (
          <li className="rounded-card border border-line p-4">
            <p className="text-sm font-sans-semibold text-ink">Write yourself</p>
            <p className="mt-1 text-sm text-ink-muted">
              {quote ? `${first} says: “${quote}”` : "Keep it short and say what you share."}
            </p>
            <Button
              href={`/messages/new?person=${chosen.id}`}
              size="sm"
              variant="quiet"
              className={`border-solid mt-3 ${TALL}`}
            >
              {conversationOf(direct) === "written" ? "Read my message" : `Write to ${first}`}
            </Button>
          </li>
        ) : null}
      </ol>
      {asking && path ? (
        <AskIntroDialog
          viaId={path.via_person_id}
          viaName={path.via_name}
          toName={path.to_name}
          onClose={() => setAsking(false)}
        />
      ) : null}
    </Panel>
  );
}

export function ConnectionSide({
  goalId,
  chosen,
  person,
  path,
  finders,
  common,
}: {
  goalId: string;
  chosen: Chosen;
  person: MeetPerson | undefined;
  path: Path | undefined;
  finders: Finder[] | null;
  common: { label: string; count: number }[];
}) {
  const role = [chosen.title, chosen.org].filter(Boolean).join(", ");
  return (
    <aside className="grid content-start gap-4" aria-label={`About ${chosen.name}`}>
      <Panel>
        <h2 className="text-base text-ink">
          <Link href={`/contacts/${chosen.id}`} className="underline-offset-4 hover:underline">
            {chosen.name}
          </Link>
        </h2>
        <div className="mt-3 flex items-start gap-3">
          <Avatar name={chosen.name} size="lg" />
          {role ? <p className="min-w-0 text-sm text-ink">{role}</p> : null}
        </div>
        <p className="mt-3 text-sm text-ink">{chosen.text ?? "Nothing in common found yet."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <MainAction
            key={chosen.id}
            id={chosen.id}
            person={person}
            goalId={goalId}
            finders={finders}
          />
        </div>
      </Panel>
      <Ways key={chosen.id} chosen={chosen} person={person} path={path} />
      {common.length ? (
        <Panel title="Most in common">
          <ul className="divide-y divide-line">
            {common.map((row) => (
              <li key={row.label} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="font-sans-semibold text-ink">{row.label}</span>
                <span className="text-ink-muted">{countOfPeople(row.count)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </aside>
  );
}
