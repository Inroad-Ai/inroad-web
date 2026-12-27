"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { JustMissed as Missed } from "@/lib/api-client/meet-choosing-pending";
import { letThemIn } from "@/lib/data/use-meet-choosing";
import { safeHref } from "@/lib/safe-href";

import { useAction } from "../people/useAction";

/** People the last search came close to keeping, each with why not. */
export function JustMissed({ goalId, people }: { goalId: string; people: Missed[] }) {
  const action = useAction();
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">Just missed your list</h2>
      <ul className="mt-2 divide-y divide-line">
        {people.map((person) => {
          const href = safeHref(person.source_url);
          return (
            <li key={person.id} className="flex items-center gap-3 py-3">
              <Avatar name={person.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-sans-semibold text-ink">{person.name}</p>
                <p className="text-sm text-ink-muted">
                  {person.reason || [person.title, person.org].filter(Boolean).join(", ")}
                </p>
                {href ? (
                  <TextLink href={href} external className="text-xs">
                    Where we found them
                  </TextLink>
                ) : null}
              </div>
              <Button
                size="sm"
                variant="quiet"
                className="border-solid max-sm:h-11"
                disabled={action.busy}
                onClick={() => void action.run(() => letThemIn(goalId, person.id))}
              >
                Let them in
              </Button>
            </li>
          );
        })}
      </ul>
      {action.error ? <Notice className="mt-2">{action.error}</Notice> : null}
    </section>
  );
}
