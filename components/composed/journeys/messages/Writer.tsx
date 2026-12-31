"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { usePeople } from "@/lib/data/people";
import { useLiveReview } from "@/lib/data/review";
import { draftKey } from "@/lib/outreach/batch";
import { useGoals } from "@/lib/workspace/goals";

import { ApproveMany } from "./ApproveMany";
import { EvidenceColumn } from "./EvidenceColumn";
import { LivePersonEditor } from "./LivePersonEditor";
import { NeverContactButton } from "./NeverContactButton";
import { NotAFitButton } from "./NotAFitButton";
import { PickPerson } from "./PickPerson";
import { QueueChips } from "./QueueChips";
import { messageWords } from "./words";

interface Current {
  /** The ?person= this was chosen under; a new one chooses again. */
  param: string | null;
  personId: string;
  sequence: number;
}

/** One screen that shows one person at a time: what they said, and the message to them. */
export function Writer() {
  const router = useRouter();
  const param = useSearchParams().get("person");
  const { items, loaded } = useLiveReview();
  const { active, journey } = useGoals();
  const founder = active?.journey === "founder";
  const contacts = useFounderContacts(founder ? active.id : null);
  const people = usePeople();
  const [current, setCurrent] = useState<Current | null>(null);
  const [approving, setApproving] = useState(false);

  // The person stays on screen after sending, when they leave the queue.
  useEffect(() => {
    if (!loaded) return;
    setCurrent((now) => {
      if (now && now.param === param) return now;
      const wanted = param ? items.find((d) => d.person_id === param) : items[0];
      const personId = param ?? wanted?.person_id;
      return personId ? { param, personId, sequence: wanted?.sequence_index ?? 0 } : null;
    });
  }, [loaded, param, items]);

  if (!loaded) return <Skeleton className="h-64 rounded-card" />;
  if (!current) return <PickPerson />;

  const key = `${current.personId}:${current.sequence}`;
  const index = items.findIndex((d) => draftKey(d) === key);
  const name =
    items[index]?.person_name ??
    (people.status === "ready"
      ? people.data.find((p) => p.id === current.personId)?.name
      : undefined) ??
    (contacts.status === "ready"
      ? contacts.data.find((c) => c.person_id === current.personId)?.name
      : undefined);
  const { one } = messageWords(journey);
  const others = items.filter((d) => d.person_id !== current.personId);

  function show(personId: string, sequence: number) {
    setCurrent({ param, personId, sequence });
  }
  function next() {
    const draft = items[(index + 1) % items.length];
    if (draft) show(draft.person_id, draft.sequence_index);
  }
  function leave() {
    const draft = others[0];
    if (draft) return show(draft.person_id, draft.sequence_index);
    setCurrent(null);
    if (param) router.replace("/messages");
  }

  return (
    <div className="grid gap-5">
      <QueueChips
        items={items}
        founder={founder}
        currentKey={key}
        onPick={(draft) => show(draft.person_id, draft.sequence_index)}
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-sans-semibold text-ink">
            {index >= 0 ? `Ready to read: ${one} ${index + 1} of ${items.length}` : `Your ${one}`}
          </h2>
          <p className="text-sm text-ink-muted">Read it, change what you like, then send.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NotAFitButton
            key={`fit:${current.personId}`}
            personId={current.personId}
            onDone={leave}
          />
          <NeverContactButton
            key={`never:${current.personId}`}
            personId={current.personId}
            onDone={leave}
          />
          {items.length > 1 ? (
            <>
              <Button size="sm" variant="quiet" onClick={next}>
                Next {one}
              </Button>
              <Button size="sm" variant="quiet" onClick={() => setApproving(true)}>
                Approve several
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <EvidenceColumn key={current.personId} personId={current.personId} name={name} />
        <div className="min-w-0">
          <LivePersonEditor
            key={key}
            personId={current.personId}
            sequence={current.sequence}
            compact
          />
        </div>
      </div>
      <ApproveMany open={approving} onClose={() => setApproving(false)} />
    </div>
  );
}
