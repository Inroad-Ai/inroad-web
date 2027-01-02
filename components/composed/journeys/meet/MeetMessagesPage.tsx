"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApproveMany } from "@/components/composed/journeys/messages/ApproveMany";
import { LiveDraftEditor } from "@/components/composed/journeys/messages/LiveDraftEditor";
import { NotAFitButton } from "@/components/composed/journeys/messages/NotAFitButton";
import { PickPerson } from "@/components/composed/journeys/messages/PickPerson";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSuggestedSendTime } from "@/hooks/useSuggestedSendTime";
import { useEvidence } from "@/lib/data/evidence";
import { useKnows } from "@/lib/data/meet-knows";
import { isNothing } from "@/lib/data/meet-message";
import { sendTimeText } from "@/lib/data/meet-report-actions";
import { hostOf, seenOn } from "@/lib/data/meet-people-view";
import { usePeople } from "@/lib/data/people";
import { useLiveReview } from "@/lib/data/review";
import { draftKey } from "@/lib/outreach/batch";
import { safeHref } from "@/lib/safe-href";
import { useGoals } from "@/lib/workspace/goals";

import { MeetLetter } from "./MeetLetter";
import { MeetMessageMore } from "./MeetMessageMore";
import { MeetProofs, type ProofCard } from "./MeetProofs";
import { MeetQueue } from "./MeetQueue";
import { ProofLine } from "./ProofLine";

const TITLES: Record<string, string> = {
  work: "Their work",
  page: "On a page",
  bio: "How they are described",
  reason: "Why we chose them",
};

/** The proofs on the left and the letter on the right, for one person. */
function Desk({
  goalId,
  personId,
  sequence,
  name,
  onHasMarks,
}: {
  goalId: string;
  personId: string;
  sequence: number;
  name?: string;
  onHasMarks: (has: boolean) => void;
}) {
  const evidence = useEvidence(personId);
  const knows = useKnows(goalId);
  const [picked, setPicked] = useState<string | null>(null);
  const [used, setUsed] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => onHasMarks(used !== ""), [used, onHasMarks]);

  const facts = evidence.status === "ready" ? (evidence.data.facts ?? []) : [];
  let quotes = 0;
  const theirs: ProofCard[] = facts
    .filter((fact) => !isNothing(fact.text))
    .map((fact) => {
      const href = safeHref(fact.source_url);
      const date = seenOn(fact.seen_at);
      return {
        id: fact.id,
        // Only a quote can be pointed at from a line.
        tag: fact.quotable ? `P${++quotes}` : "",
        title: TITLES[fact.kind] ?? "What we found",
        text: fact.text,
        quoted: Boolean(fact.quotable),
        from: href ? [hostOf(href), date ? `read ${date}` : ""].filter(Boolean).join(", ") : "",
        href,
      };
    });
  const mine =
    knows.status === "ready" && knows.data
      ? [
          ...knows.data.told.map((item) => ({ item, title: "You told us" })),
          ...knows.data.read.map((item) => ({ item, title: "We read it" })),
        ]
      : [];
  const ids = used.split(" ");
  const yours: ProofCard[] = mine
    .filter(({ item }) => ids.includes(`y:${item.id}`))
    .map(({ item, title }, index) => ({
      id: `y:${item.id}`,
      tag: `Y${index + 1}`,
      title,
      text: item.text,
      quoted: false,
      from: [item.source, seenOn(item.date)].filter(Boolean).join(", "),
      href: safeHref(item.link),
    }));
  // Her facts are numbered in the order they are listed, among those the text uses.
  const proofs = [
    ...theirs.filter((card) => card.quoted),
    ...mine.map(({ item }) => ({
      id: `y:${item.id}`,
      text: item.text,
      tag: yours.find((card) => card.id === `y:${item.id}`)?.tag ?? "",
    })),
  ];
  const cards = [...theirs, ...yours];
  const selected = picked ?? ids[0] ?? null;
  const report = useCallback((next: string) => setUsed(next), []);

  return (
    <div ref={box} className="relative grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-5">
      <div className="min-w-0 max-lg:order-2 lg:col-span-2">
        <MeetProofs
          first={name?.split(" ")[0] ?? ""}
          loading={evidence.status === "loading"}
          theirs={theirs}
          yours={yours}
          selected={selected}
          onSelect={setPicked}
        />
      </div>
      <div className="min-w-0 lg:col-span-3">
        <LiveDraftEditor
          personId={personId}
          sequence={sequence}
          compact
          renderLetter={(context) => (
            <MeetLetter
              context={context}
              goalId={goalId}
              proofs={proofs}
              cards={cards}
              selected={selected}
              onSelect={setPicked}
              onUsed={report}
            />
          )}
        />
      </div>
      <ProofLine within={box} id={selected} version={`${used}:${theirs.length}`} />
    </div>
  );
}

interface Current {
  /** The ?person= this was chosen under; a new one chooses again. */
  param: string | null;
  personId: string;
  sequence: number;
}

function Messages({ goalId }: { goalId: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const param = search.get("person");
  const suggested = useSuggestedSendTime();
  const { items, loaded, problem, reload } = useLiveReview();
  const people = usePeople();
  const [current, setCurrent] = useState<Current | null>(null);
  const [approving, setApproving] = useState(false);
  const [hasMarks, setHasMarks] = useState(false);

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

  if (!loaded) return <PageSkeleton label="Loading your messages" />;
  if (!current) {
    if (!problem) return <PickPerson />;
    return <ErrorBlock what="your messages" message={problem} onRetry={reload} />;
  }

  const key = `${current.personId}:${current.sequence}`;
  const index = items.findIndex((d) => draftKey(d) === key);
  const name =
    items[index]?.person_name ??
    (people.status === "ready"
      ? people.data.find((p) => p.id === current.personId)?.name
      : undefined);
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
    if (!param) return;
    const day = search.get("day");
    router.replace(day ? `/messages?day=${encodeURIComponent(day)}` : "/messages");
  }

  return (
    <div className="grid grid-cols-1 min-w-0 gap-5">
      <MeetQueue
        items={items}
        currentKey={key}
        onPick={(draft) => show(draft.person_id, draft.sequence_index)}
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-sans-semibold text-ink">
            {index >= 0 ? `Ready to read: message ${index + 1} of ${items.length}` : "Your message"}
          </h2>
          <p className="text-sm text-ink-muted">
            {hasMarks
              ? "Tap a line to see what it is based on."
              : "Read it, change what you like, then send."}
          </p>
          {suggested && index >= 0 ? (
            <p className="mt-1 text-sm text-ink">
              Send later is set to {sendTimeText(suggested)}. Press Schedule it under each message
              you want to go out then.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 [&_button]:border-solid">
          <NotAFitButton
            key={`fit:${current.personId}`}
            personId={current.personId}
            onDone={leave}
          />
          {items.length > 1 ? (
            <Button size="sm" variant="quiet" icon={<Ic n="chev" />} onClick={next}>
              Next message
            </Button>
          ) : null}
          <MeetMessageMore
            key={`more:${current.personId}`}
            personId={current.personId}
            onNever={leave}
            onApproveMany={items.length > 1 ? () => setApproving(true) : undefined}
          />
        </div>
      </div>
      <Desk
        key={key}
        goalId={goalId}
        personId={current.personId}
        sequence={current.sequence}
        name={name}
        onHasMarks={setHasMarks}
      />
      <ApproveMany open={approving} onClose={() => setApproving(false)} />
    </div>
  );
}

export function MeetMessagesPage() {
  const { active } = useGoals();
  return (
    <Screen>
      <PageHeader
        title="Messages"
        icon="mail"
        info="Introlee checks your Gmail for replies every 30 minutes."
        actions={
          <>
            <Button href="/messages?view=all" variant="quiet" size="sm" className="border-solid">
              All messages
            </Button>
            <Button
              href="/writing"
              variant="quiet"
              size="sm"
              className="border-solid"
              icon={<Ic n="pen" />}
            >
              How we write
            </Button>
          </>
        }
      />
      {active ? <Messages goalId={active.id} /> : <PageSkeleton label="Loading your messages" />}
    </Screen>
  );
}
