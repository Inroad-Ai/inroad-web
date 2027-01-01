"use client";

import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { Claim } from "@/components/composed/workspace/Claim";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { ago } from "@/lib/workspace/dates";
import { lookupEmail, usePeople, usePerson } from "@/lib/data/people";
import { invalidate } from "@/lib/data/use-live";
import { useMessages } from "@/lib/workspace/messages";
import type { Thread } from "@/lib/workspace/messages-machine";
import { useNotRelevant, useNotes, useSaved } from "@/lib/workspace/people-state";

import { DrawerFrame } from "./DrawerFrame";
import { NoWayYet } from "./NoWayYet";
import { PersonGone } from "./PersonGone";
import { WorkPersonBlock as Block } from "./WorkPersonBlock";
import { WorkPersonReach } from "./WorkPersonReach";

const STAGES = ["Found", "Contacted", "Replied", "Closed"] as const;

function stageOf(t: Thread | undefined, dismissed: boolean): (typeof STAGES)[number] {
  if (dismissed || t?.status === "Stopped" || t?.status === "Bounced") return "Closed";
  if (t?.status === "Replied") return "Replied";
  if (t && t.sequence.sent > 0) return "Contacted";
  return "Found";
}

export function WorkPersonDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const people = usePeople();
  const person = usePerson(id);
  const { byPerson } = useMessages();
  const [saved, setSaved] = useSaved();
  const [dismissed, setDismissed] = useNotRelevant();
  const [notes, setNotes] = useNotes();
  const [noting, setNoting] = useState(false);
  const [draft, setDraft] = useState("");

  if (!person) {
    return (
      <DrawerFrame title="Person" onClose={onClose}>
        {people.status === "loading" ? (
          <RecordSkeleton label="Loading this person" />
        ) : people.status === "error" ? (
          <ErrorBlock
            what="this person"
            message={people.message}
            onRetry={() => invalidate("people")}
          />
        ) : (
          <PersonGone href="/contacts" label="Open people" />
        )}
      </DrawerFrame>
    );
  }

  const thread = byPerson(person.id);
  const notRelevant = dismissed.includes(person.id);
  const stage = stageOf(thread, notRelevant);
  const mine = notes[person.id] ?? [];

  const history = [...(thread?.events ?? [])].sort((a, b) => a.daysAgo - b.daysAgo);

  const actions = (
    <>
      {thread ? (
        <Button href={`/messages/${person.id}`} size="sm">
          {thread.status === "Replied" ? "Reply" : "Open thread"}
        </Button>
      ) : person.email || person.profileUrl ? (
        <Button href={`/messages/new?person=${person.id}`} size="sm">
          Write
        </Button>
      ) : (
        <NoWayYet
          name={person.name}
          company={person.companyName}
          look={async () => Boolean(await lookupEmail(person.id))}
        />
      )}
      <Button size="sm" variant="quiet" onClick={() => setNoting((n) => !n)}>
        Add a note
      </Button>
      <Button
        size="sm"
        variant="quiet"
        onClick={() =>
          setSaved(
            saved.includes(person.id)
              ? saved.filter((x) => x !== person.id)
              : [...saved, person.id],
          )
        }
      >
        {saved.includes(person.id) ? "Saved" : "Save"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() =>
          setDismissed(
            notRelevant ? dismissed.filter((x) => x !== person.id) : [...dismissed, person.id],
          )
        }
      >
        {notRelevant ? "Mark relevant again" : "Not relevant"}
      </Button>
    </>
  );

  return (
    <DrawerFrame title={person.name} onClose={onClose} footer={actions}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-start gap-4">
          <Avatar name={person.name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{person.kind}</Badge>
              {person.city ? <span className="text-sm text-ink-muted">{person.city}</span> : null}
            </div>
            <p className="mt-1 text-ink">{person.headline}</p>
            {person.companyName ? (
              <p className="text-sm text-ink-muted">{person.companyName}</p>
            ) : null}
          </div>
        </header>

        {notRelevant ? (
          <Notice tone="neutral" boxed>
            Marked not relevant. They will not be suggested again.
          </Notice>
        ) : null}
        {noting ? (
          <div className="space-y-2">
            <Textarea
              aria-label="Your note"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Only you see this"
            />
            <Button
              size="sm"
              disabled={!draft.trim()}
              onClick={() => {
                setNotes({ ...notes, [person.id]: [...mine, draft.trim()] });
                setDraft("");
                setNoting(false);
              }}
            >
              Save note
            </Button>
          </div>
        ) : null}

        <ol aria-label="Stage" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {STAGES.map((s) => (
            <li
              key={s}
              aria-current={s === stage ? "step" : undefined}
              className={
                s === stage
                  ? "font-sans-semibold text-ink underline underline-offset-4"
                  : "text-ink-faint"
              }
            >
              {s}
            </li>
          ))}
        </ol>

        <Block title="Why you two should connect">
          <ul className="space-y-2 text-sm text-ink">
            {person.why.map((c, i) => (
              <li key={i}>
                <Claim claim={c} />
              </li>
            ))}
          </ul>
        </Block>

        <Block title="What they talk about">
          {person.talksAbout.length === 0 ? (
            <p className="text-sm text-ink-muted">We have not read anything recent from them.</p>
          ) : (
            <ul className="space-y-2 text-sm text-ink">
              {person.talksAbout.map((t, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2">
                  <span className="w-28 shrink-0 text-ink-muted">{ago(t.daysAgo)}</span>
                  <span>{t.text}</span>
                  <Provenance kind={t.source} />
                </li>
              ))}
            </ul>
          )}
        </Block>

        <Block title="History with you">
          {history.length === 0 && mine.length === 0 ? (
            <p className="text-sm text-ink-muted">Nothing yet. You have not written to them.</p>
          ) : (
            <ul className="space-y-1 text-sm text-ink">
              {history.map((h, i) => (
                <li key={i}>
                  <span className="text-ink-muted">{ago(h.daysAgo)}.</span> {h.text}
                </li>
              ))}
              {mine.map((n, i) => (
                <li key={`n${i}`}>
                  <span className="text-ink-muted">Your note.</span> {n} <Provenance kind="told" />
                </li>
              ))}
            </ul>
          )}
        </Block>

        <WorkPersonReach key={person.id} person={person} />
      </div>
    </DrawerFrame>
  );
}
