"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, setContacted, setNotRelevant } from "@/lib/data/meet-people";
import { usableEmail, type Finder } from "@/lib/data/email-rule";
import { isInTouch, isNotRelevant } from "@/lib/data/meet-people-view";

import { EmailRuleBlock } from "./EmailRuleBlock";

/** The one thing to do with this person, and the rest behind a menu. */
export function MeetPersonActions({
  person,
  goalId,
  finders,
  onError,
}: {
  person: MeetPerson;
  goalId: string | undefined;
  finders: Finder[] | null;
  onError: (message: string | null) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const turnedDown = isNotRelevant(person);
  const inTouch = isInTouch(person);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    onError(null);
    try {
      await work();
    } catch (caught) {
      onError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };
  const items: MenuItem[] = [
    ...(goalId && !turnedDown && !inTouch
      ? [
          {
            key: "contacted",
            label: "Mark as contacted",
            onSelect: () => void run(() => setContacted(goalId, person.id)),
          },
        ]
      : []),
    ...(goalId
      ? [
          {
            key: "relevance",
            label: turnedDown ? "Bring back" : "Not relevant",
            onSelect: () => void run(() => setNotRelevant(goalId, person.id, !turnedDown)),
          },
        ]
      : []),
    {
      key: "open",
      label: "Open their page",
      onSelect: () => router.push(`/contacts/${person.id}`, { scroll: false }),
    },
  ];
  return (
    <div className="flex shrink-0 items-center justify-end gap-1.5">
      {turnedDown ? (
        goalId ? (
          <Button
            size="xs"
            variant="quiet"
            disabled={busy}
            onClick={() => void run(() => setNotRelevant(goalId, person.id, false))}
          >
            Bring back
          </Button>
        ) : null
      ) : inTouch ? (
        <Button href={`/conversations/${person.id}`} size="xs">
          Open conversation
        </Button>
      ) : usableEmail(person) ? (
        <Button href={`/messages/new?person=${person.id}`} size="xs">
          Write to them
        </Button>
      ) : goalId ? (
        <EmailRuleBlock person={person} goalId={goalId} finders={finders} links={false} compact />
      ) : null}
      <Menu
        label={`More for ${person.name}`}
        items={items}
        size="compact"
        trigger={<span aria-hidden>⋯</span>}
      />
    </div>
  );
}
