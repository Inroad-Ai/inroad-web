import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { leadWords, type Need } from "@/lib/data/meet-home";
import { titleLine } from "@/lib/data/meet-list";

import { PersonLink, type OpenPerson } from "./HomePerson";

/** The one thing that matters most, with their words or the reason. `message` is the
 * written message or answer to show beside it, when there is one. */
export function HomeLead({
  need,
  message,
  reach = null,
  onOpen,
}: {
  need: Need;
  message: { note: string; text: string } | null;
  /** How to get an email, for someone who has none. */
  reach?: ReactNode;
  onOpen: OpenPerson;
}) {
  const { tag, title, quote } = leadWords(need);
  const { person } = need;
  const role = titleLine(person);
  // "Open their page" opens the panel; every other step is a page of its own.
  const next = need.kind === "found" ? { onClick: () => onOpen(person.id) } : { href: need.href };
  return (
    <section
      className={`grid grid-cols-1 min-w-0 overflow-hidden rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle ${message ? "md:grid-cols-lead" : ""}`}
    >
      <div className="min-w-0 p-5">
        <p className="flex items-center gap-2 text-sm font-sans-semibold text-accent-hover">
          <Ic n="mail" size="s" />
          {tag}
        </p>
        <h2 className="mt-2 break-words text-lg font-sans-semibold text-ink">{title}</h2>
        <p className="mt-1 break-words text-sm text-ink-muted">
          <PersonLink id={person.id} onOpen={onOpen} className="text-ink hover:underline">
            {person.name}
          </PersonLink>
          {role ? `, ${role}` : ""}
        </p>
        {quote ? (
          <blockquote className="mt-3 line-clamp-5 break-words border-l-4 border-accent-line pl-3 text-sm text-ink">
            {quote}
          </blockquote>
        ) : null}
        {reach ? <div className="mt-4">{reach}</div> : null}
        <Button
          {...next}
          variant={reach ? "quiet" : "primary"}
          className={`mt-4 max-sm:h-11 ${reach ? "border-solid" : ""}`}
        >
          {need.button}
        </Button>
      </div>
      {message ? (
        <div className="min-w-0 border-accent-line p-5 max-md:border-t md:border-l">
          <p className="text-sm text-accent-hover">{message.note}</p>
          <p className="mt-2 line-clamp-6 whitespace-pre-line break-words rounded-card border border-line bg-surface p-4 text-sm text-ink">
            {message.text}
          </p>
        </div>
      ) : null}
    </section>
  );
}
