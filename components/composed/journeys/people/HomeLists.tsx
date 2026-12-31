"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import type { Need } from "@/lib/data/meet-home";

import { ReasonChip } from "./MeetChips";

const SHOWN = 4;

export function NeedsYourYes({ needs }: { needs: Need[] }) {
  const [all, setAll] = useState(false);
  return (
    <section className="min-w-0 rounded-card border border-line p-4">
      <h2 className="flex items-center gap-2 font-sans-semibold text-ink">
        Needs your yes
        {needs.length ? (
          <span className="rounded-chip bg-warning-subtle px-2 text-xs text-warning">
            {needs.length}
          </span>
        ) : null}
      </h2>
      <p className="text-xs text-ink-muted">Nothing leaves IntroLee before you say yes.</p>
      {needs.length ? (
        <ul className="mt-1 divide-y divide-line">
          {(all ? needs : needs.slice(0, SHOWN)).map((need) => (
            <li key={need.person.id} className="flex flex-wrap items-center gap-3 py-3">
              <Avatar name={need.person.name} size="sm" />
              <div className="min-w-0 flex-1 basis-32">
                <p className="text-sm font-sans-semibold text-ink">{need.title}</p>
                <p className="line-clamp-2 text-sm text-ink-muted">{need.detail}</p>
              </div>
              <Button
                href={need.href}
                size="sm"
                variant="quiet"
                className="border-solid max-sm:h-11"
              >
                {need.button}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">Nothing waiting for you.</p>
      )}
      {needs.length > SHOWN ? (
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={all}
          className="mt-1"
          onClick={() => setAll(!all)}
        >
          {all ? "Show fewer" : `Show all ${needs.length}`}
        </Button>
      ) : null}
    </section>
  );
}

export function NewPeople({ title, people }: { title: string; people: MeetPerson[] }) {
  if (!people.length) return null;
  return (
    <section className="min-w-0 rounded-card border border-line p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-sans-semibold text-ink">{title}</h2>
        <TextLink href="/contacts" className="max-sm:py-3">
          See all
        </TextLink>
      </div>
      <ul className="mt-1 divide-y divide-line">
        {people.map((person) => (
          <li key={person.id}>
            <Link
              href={`/contacts/${person.id}`}
              className="flex min-h-11 items-center gap-3 rounded-sm py-3 hover:bg-surface-raised"
            >
              <Avatar name={person.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-sans-semibold text-ink max-sm:line-clamp-2 sm:truncate">
                  {person.name}
                </span>
                <span className="block text-sm text-ink-muted max-sm:line-clamp-2 sm:truncate">
                  {person.common_ground?.[0]?.text ?? person.title}
                </span>
              </span>
              <ReasonChip person={person} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
