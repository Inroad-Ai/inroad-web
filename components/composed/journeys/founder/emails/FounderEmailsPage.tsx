"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { ApproveMany } from "@/components/composed/journeys/messages/ApproveMany";
import { NeverContactButton } from "@/components/composed/journeys/messages/NeverContactButton";
import { NotAFitButton } from "@/components/composed/journeys/messages/NotAFitButton";
import { PickPerson } from "@/components/composed/journeys/messages/PickPerson";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useHeldSends } from "@/lib/data/held-sends";
import { usePeople } from "@/lib/data/people";
import { useLiveReview } from "@/lib/data/review";
import {
  emailQueue,
  entryKey,
  nextAfterSend,
  parsePicked,
  type QueueEntry,
} from "@/lib/founder/emails";
import { useGoals } from "@/lib/workspace/goals";

import { EmailDesk } from "./EmailDesk";
import { EmailQueue } from "./EmailQueue";
import { NotFitDrawer } from "./NotFitDrawer";

interface Current {
  /** The address bar this was chosen under; a new one chooses again. */
  param: string;
  personId: string;
  sequence: number;
}

/** One email at a time: what it stands on, the letter, and what to do with it. */
function Emails({ goalId }: { goalId: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const asked = search.get("person");
  const pickedParam = search.get("people");
  const review = useLiveReview();
  const { items, loaded } = review;
  const contacts = useFounderContacts(goalId);
  const people = usePeople();
  const [current, setCurrent] = useState<Current | null>(null);
  const [approving, setApproving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [hasMarks, setHasMarks] = useState(false);
  /** Who the last email went to, while the one opened after it is on screen. */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const held = useHeldSends();
  const gone = useRef(new Set<string>());

  const all = useMemo(() => (contacts.status === "ready" ? contacts.data : []), [contacts]);
  const picked = parsePicked(pickedParam);
  const queue = emailQueue(items, all, picked);
  const ready = loaded && contacts.status !== "loading";
  const param = `${asked ?? ""}|${pickedParam ?? ""}`;
  const wanted = asked ? queue.find((e) => e.personId === asked) : queue[0];
  const wantedId = asked ?? wanted?.personId ?? null;
  const wantedSequence = wanted?.sequence ?? 0;

  // The person stays on screen after sending, when they leave the queue.
  useEffect(() => {
    if (!ready) return;
    setCurrent((now) => {
      if (now && now.param === param) return now;
      return wantedId ? { param, personId: wantedId, sequence: wantedSequence } : null;
    });
  }, [ready, param, wantedId, wantedSequence]);

  // A send that succeeds opens the next one. The wait to undo it is on the bar all pages share.
  useEffect(() => {
    for (const send of held) {
      if (send.status !== "sent" || !send.key.startsWith("send:")) continue;
      const sentKey = send.key.slice("send:".length);
      if (gone.current.has(sentKey)) continue;
      gone.current.add(sentKey);
      if (!current || entryKey(current) !== sentKey) continue;
      const following = nextAfterSend(queue, sentKey, gone.current);
      if (!following) continue;
      const to = all.find((c) => c.person_id === current.personId)?.name;
      setSentTo(to ?? queue.find((e) => entryKey(e) === sentKey)?.company ?? "them");
      setSkipping(false);
      setCurrent({ param, personId: following.personId, sequence: following.sequence });
    }
  }, [held, current, queue, all, param]);

  if (!ready) return <Skeleton className="h-64 !rounded-card" />;
  const problem = contacts.status === "error" ? contacts.message : review.problem;
  if (!current && problem !== null) {
    return (
      <ErrorBlock
        what="your emails"
        message={problem}
        onRetry={() => {
          contacts.reload();
          review.reload();
        }}
      />
    );
  }
  if (!current) return <PickPerson />;

  const key = entryKey(current);
  const index = queue.findIndex((e) => entryKey(e) === key);
  const contact = all.find((c) => c.person_id === current.personId);
  const name =
    contact?.name ??
    (people.status === "ready"
      ? people.data.find((p) => p.id === current.personId)?.name
      : undefined);
  const sent =
    current.sequence === 0 && Boolean(contact && ["sent", "replied"].includes(contact.status));
  const noAddress = Boolean(contact && !contact.email && contact.status === "none");
  const others = queue.filter((e) => e.personId !== current.personId);

  function show(entry: QueueEntry) {
    setSkipping(false);
    setSentTo(null);
    setCurrent({ param, personId: entry.personId, sequence: entry.sequence });
  }
  const following = others.length > 0 ? queue[(index + 1) % queue.length] : undefined;
  const next = following ? () => show(following) : undefined;
  function leave() {
    setSkipping(false);
    setSentTo(null);
    if (others[0]) return show(others[0]);
    setCurrent(null);
    if (asked || pickedParam) router.replace("/messages");
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <EmailQueue entries={queue} currentKey={key} onPick={show} />
      {contacts.status === "error" ? (
        <p role="status" className="text-sm text-ink-muted">
          Could not load your customers.{" "}
          <button type="button" className="underline" onClick={contacts.reload}>
            Try again
          </button>
        </p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3 max-sm:contents">
        <div>
          <h2 className="text-xl font-sans-semibold text-ink">
            {sentTo
              ? "Sent. The next one is open"
              : sent
                ? "Sent"
                : index >= 0
                  ? `Ready to read: email ${index + 1} of ${queue.length}`
                  : noAddress
                    ? `No email for ${name ?? "them"} yet`
                    : "Your email"}
          </h2>
          <p role="status" className="text-sm text-ink-muted">
            {sentTo
              ? `To ${sentTo}, from your own address.`
              : sent
                ? `To ${name ?? "them"}, from your own address.`
                : hasMarks
                  ? "Tap a line to see what it is based on."
                  : noAddress
                    ? "Add an address first. Then we write the email for you."
                    : "Read it, change what you like, then send."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:order-last [&_button]:border-solid">
          {contact ? (
            <Button size="sm" variant="quiet" onClick={() => setSkipping(true)}>
              Not a fit
            </Button>
          ) : (
            <NotAFitButton key={current.personId} personId={current.personId} onDone={leave} />
          )}
          <NeverContactButton
            key={`never:${current.personId}`}
            personId={current.personId}
            onDone={leave}
          />
          {next ? (
            <Button size="sm" variant="quiet" icon={<Ic n="chev" />} onClick={next}>
              Next email
            </Button>
          ) : null}
          {items.length > 1 ? (
            <Button size="sm" variant="quiet" onClick={() => setApproving(true)}>
              Approve several
            </Button>
          ) : null}
        </div>
      </div>
      <EmailDesk
        key={key}
        goalId={goalId}
        personId={current.personId}
        sequence={current.sequence}
        contact={contact}
        name={name}
        onNext={next}
        onHasMarks={setHasMarks}
      />
      {skipping && contact ? (
        <NotFitDrawer
          goalId={goalId}
          contact={contact}
          onClose={() => setSkipping(false)}
          onDone={leave}
        />
      ) : null}
      <ApproveMany open={approving} onClose={() => setApproving(false)} />
    </div>
  );
}

export function FounderEmailsPage() {
  const { active } = useGoals();
  return (
    <Screen>
      <PageHeader
        title="Emails"
        icon="mail"
        info="IntroLee checks your Gmail for replies every 30 minutes."
        actions={
          <>
            <Button href="/messages?view=all" variant="quiet" size="sm" className="border-solid">
              All emails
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
      {active ? <Emails goalId={active.id} /> : <Skeleton className="h-64 !rounded-card" />}
    </Screen>
  );
}
