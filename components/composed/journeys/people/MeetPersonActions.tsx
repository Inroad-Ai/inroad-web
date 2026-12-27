"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, setContacted, setNotRelevant } from "@/lib/data/meet-people";
import { isInTouch, isNotRelevant } from "@/lib/data/meet-people-view";

/** The small menu at the end of a row. Everything else is in the person's panel. */
export function MeetPersonActions({
  person,
  goalId,
  onError,
}: {
  person: MeetPerson;
  goalId: string | undefined;
  onError: (message: string | null) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const turnedDown = isNotRelevant(person);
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
    {
      key: "open",
      label: "Open their page",
      onSelect: () => router.push(`/contacts/${person.id}`, { scroll: false }),
    },
    ...(goalId && !turnedDown && !isInTouch(person)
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
  ];
  return (
    <Menu
      label={`More for ${person.name}`}
      items={items}
      disabled={busy}
      triggerClassName="grid h-11 w-11 place-items-center rounded-sm text-ink-muted hover:bg-ink/5 hover:text-ink md:h-7 md:w-7"
      trigger={<Ic n="more" />}
    />
  );
}
