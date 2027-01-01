"use client";

import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import type { Need } from "@/lib/data/meet-home";

import { PersonLink, type OpenPerson } from "./HomePerson";
import { ReasonChip } from "./MeetChips";

const SHOWN = 3;

export function NeedsYourYes({ needs, onOpen }: { needs: Need[]; onOpen: OpenPerson }) {
  const [all, setAll] = useState(false);
  return (
    <Panel
      title="Needs your yes"
      action={needs.length ? <Badge tone="warning">{needs.length}</Badge> : undefined}
    >
      {needs.length ? (
        <ul className="divide-y divide-line">
          {(all ? needs : needs.slice(0, SHOWN)).map((need, index) => (
            <li
              key={need.person.id}
              className="flex flex-wrap items-center gap-3 py-3 text-sm first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1 basis-32">
                <PersonLink
                  id={need.person.id}
                  onOpen={onOpen}
                  className="break-words font-sans-semibold text-ink hover:underline"
                >
                  {need.title}
                </PersonLink>
                <p className="text-ink-muted sm:line-clamp-2">{need.detail}</p>
              </div>
              <Button
                href={need.href}
                size="sm"
                variant={index === 0 ? "primary" : "quiet"}
                className="max-sm:h-11"
              >
                {need.button}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">
          Nothing waits for your yes. We show the next one here.
        </p>
      )}
      {needs.length > SHOWN ? (
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={all}
          className="mt-3 max-sm:h-11"
          onClick={() => setAll(!all)}
        >
          {all ? "Show fewer" : `Show all ${needs.length}`}
        </Button>
      ) : null}
      <p className="mt-3 text-sm text-ink-muted">Nothing leaves IntroLee before you say yes.</p>
    </Panel>
  );
}

export function NewPeople({
  title,
  people,
  onOpen,
}: {
  title: string;
  people: MeetPerson[];
  onOpen: OpenPerson;
}) {
  if (!people.length) return null;
  return (
    <Panel
      title={title}
      action={
        <TextLink href="/contacts" className="max-sm:py-3">
          See all
        </TextLink>
      }
    >
      <ul className="divide-y divide-line">
        {people.map((person) => (
          <li key={person.id}>
            <PersonLink
              id={person.id}
              onOpen={onOpen}
              className="flex min-h-11 items-center gap-3 rounded-sm py-2.5 text-sm hover:bg-surface-raised"
            >
              <Avatar name={person.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block break-words font-sans-semibold text-ink">{person.name}</span>
                <span className="text-ink-muted sm:line-clamp-2">
                  {person.common_ground?.[0]?.text ?? person.title}
                </span>
              </span>
              <ReasonChip person={person} />
            </PersonLink>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
