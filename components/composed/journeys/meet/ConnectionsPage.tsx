"use client";

import Link from "next/link";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { ConnectedPerson } from "@/lib/api-client/meet-people";
import { useMeetConnections } from "@/lib/data/meet-people";
import { safeHref } from "@/lib/safe-href";

import { MeetGate } from "./MeetGate";

function PersonName({ person }: { person: ConnectedPerson }) {
  return (
    <>
      <Link
        href={`/contacts/${person.person_id}`}
        className="font-sans-semibold text-ink underline-offset-4 hover:underline"
      >
        {person.name}
      </Link>
      <span className="text-ink-muted">
        {[person.title, person.org].filter(Boolean).length
          ? `, ${[person.title, person.org].filter(Boolean).join(", ")}`
          : ""}
      </span>
    </>
  );
}

function Body({ goalId }: { goalId: string }) {
  const state = useMeetConnections(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return <ErrorBlock what="your connections" message={state.message} onRetry={state.reload} />;
  }
  const { groups, paths, none } = state.data;
  const shared = groups.filter((group) => group.people.length);
  if (!shared.length && !paths.length && !none.length) {
    return (
      <EmptyBlock
        title="Nobody to connect yet"
        action={
          <Button href="/contacts" size="sm">
            See your people
          </Button>
        }
      >
        When people are found, what you share with each of them shows here.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid max-w-3xl gap-4">
      {shared.map((group) => (
        <Panel key={group.kind} title={`${group.label} · ${group.people.length}`}>
          <ul className="grid gap-3 text-sm">
            {group.people.map((person) => (
              <li key={person.person_id}>
                <p>
                  <PersonName person={person} />
                </p>
                <p className="text-ink">{person.text}</p>
                {person.yours || person.theirs ? (
                  <p className="text-ink-muted">
                    You: {person.yours}. Them: {person.theirs}.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ))}
      {paths.length ? (
        <Panel title="Through someone you met">
          <ul className="grid gap-3 text-sm">
            {paths.map((path) => {
              const href = safeHref(path.source_url);
              return (
                <li key={`${path.to_person_id}:${path.via_person_id}`}>
                  <p className="text-ink">
                    <Link
                      href={`/contacts/${path.to_person_id}`}
                      className="font-sans-semibold underline-offset-4 hover:underline"
                    >
                      {path.to_name}
                    </Link>
                    : {path.text}
                  </p>
                  <p className="flex flex-wrap items-center gap-3 text-ink-muted">
                    <Link
                      href={`/contacts/${path.via_person_id}`}
                      className="underline underline-offset-4"
                    >
                      You could ask {path.via_name}
                    </Link>
                    {href ? (
                      <TextLink href={href} external>
                        See the page
                      </TextLink>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : null}
      {none.length ? (
        <Panel title="Nothing in common found yet">
          <ul className="grid gap-2 text-sm">
            {none.map((person) => (
              <li key={person.person_id}>
                <PersonName person={person} />
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}

export function ConnectionsPage() {
  return (
    <Screen>
      <PageHeader
        title="How you are connected"
        icon="globe"
        info="Only real things: what you share, and pages that name two people together."
      />
      <MeetGate>{(goal) => <Body key={goal.id} goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
