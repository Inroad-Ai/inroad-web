"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { loadState } from "@/lib/mock/store";
import { ago } from "@/lib/workspace/dates";
import { usePerson } from "@/lib/data/people";
import { Skeleton } from "@/components/ui/Skeleton";
import { dataSource } from "@/lib/data/flags";
import { useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";
import type { Thread } from "@/lib/workspace/messages-machine";
import {
  lookupFor,
  rankedWarm,
  useLookups,
  useNotRelevant,
  useNotes,
  useSaved,
} from "@/lib/workspace/people-state";
import { useRequests } from "@/lib/workspace/requests";

import { WarmPathDiagram } from "./WarmPathDiagram";
import { MeetPersonDetail } from "./MeetPeople";

const STAGES = ["Found", "Contacted", "Replied", "Closed"] as const;

function stageOf(t: Thread | undefined, dismissed: boolean): (typeof STAGES)[number] {
  if (dismissed || t?.status === "Stopped" || t?.status === "Bounced") return "Closed";
  if (t?.status === "Replied") return "Replied";
  if (t && t.sequence.sent > 0) return "Contacted";
  return "Found";
}

const trustTone = { Verified: "success", Likely: "warning", Unverified: "neutral" } as const;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function PersonBody({ id }: { id: string }) {
  const person = usePerson(id);
  const { byPerson, email } = useMessages();
  const { requests } = useRequests();
  const [saved, setSaved] = useSaved();
  const [dismissed, setDismissed] = useNotRelevant();
  const [notes, setNotes] = useNotes();
  const [lookups, setLookups] = useLookups();
  const [noting, setNoting] = useState(false);
  const [draft, setDraft] = useState("");
  const [lookupError, setLookupError] = useState(false);

  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        They may have been removed from your list.
      </EmptyBlock>
    );
  }

  const thread = byPerson(person.id);
  const notRelevant = dismissed.includes(person.id);
  const stage = stageOf(thread, notRelevant);
  const contact = lookups[person.id] ?? person.email;
  const mine = notes[person.id] ?? [];
  const asked = requests.filter((r) => r.fromEmail === email && r.toPersonId === person.id);
  const paths = rankedWarm(person);

  const lookup = () => {
    if (loadState().flags.lookupDown) {
      setLookupError(true);
      return;
    }
    setLookupError(false);
    setLookups({ ...lookups, [person.id]: lookupFor(person) });
  };

  const history = [
    ...(thread?.events.map((e) => ({ text: e.text, daysAgo: e.daysAgo })) ?? []),
    ...asked.map((r) => ({
      text: `You asked for an introduction: ${r.state}.`,
      daysAgo: r.sentDaysAgo,
    })),
  ].sort((a, b) => a.daysAgo - b.daysAgo);

  return (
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

      <div className="flex flex-wrap gap-2">
        {thread ? (
          <Button href={`/messages/${person.id}`} size="sm">
            {thread.status === "Replied" ? "Reply" : "Open thread"}
          </Button>
        ) : (
          <Button href={`/messages/new?person=${person.id}`} size="sm">
            Write
          </Button>
        )}
        <Button href={`/contacts/${person.id}/introduce`} size="sm" variant="quiet">
          How to connect
        </Button>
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
      </div>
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
          <p className="text-sm text-ink-muted">
            Nothing yet. You have not written to them or asked for an introduction.
          </p>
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

      <Block title="Warm paths">
        {paths.length === 0 ? (
          <p className="text-sm text-ink-muted">
            We found no one who connects you. You can write directly or ask for an introduction on
            Inroad.
          </p>
        ) : (
          <>
            <WarmPathDiagram paths={paths} them={person.name} />
            <ol className="mt-3 space-y-2 text-sm text-ink">
              {paths.map((p) => (
                <li key={p.viaName} className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      p.strength === "Strong"
                        ? "success"
                        : p.strength === "Medium"
                          ? "teal"
                          : "neutral"
                    }
                  >
                    {p.strength}
                  </Badge>
                  <b>{p.viaName}</b>
                  <span>{p.reason}</span>
                  <Provenance kind={p.source} />
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-3 text-xs text-ink-muted">
          Inroad does not read anyone&apos;s contact list.
        </p>
      </Block>

      <Block title="Contact">
        {contact ? (
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
            <span className="font-sans-semibold">{contact.address}</span>
            <Badge tone={trustTone[contact.trust]} dot>
              {contact.trust}
            </Badge>
            <span className="text-ink-muted">
              From {contact.provider}, read {ago(contact.readDaysAgo)}
            </span>
          </p>
        ) : (
          <div>
            <p className="text-sm text-ink-muted">
              We have not looked up an email. We only do that when you ask.
            </p>
            <Button className="mt-2" size="sm" variant="quiet" onClick={lookup}>
              Look up email
            </Button>
            {lookupError ? (
              <Notice className="mt-2" tone="error">
                The lookup service is not available right now. Nothing was changed. Try again later.
              </Notice>
            ) : null}
          </div>
        )}
      </Block>
    </div>
  );
}

export function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const person = usePerson(id);
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (!goalsLoaded && !goalsFailed) {
    return (
      <Screen what="this person">
        <PageTitle title="Person" />
        <Skeleton className="h-64" />
      </Screen>
    );
  }
  if (active?.journey === "meet_people" && dataSource("meetPeople") === "live") {
    return (
      <Screen what="this person">
        <PageTitle title="Person" />
        <MeetPersonDetail id={id} />
      </Screen>
    );
  }
  return (
    <Screen what="this person">
      <PageTitle title={person?.name ?? "Person"} />
      <PersonBody id={id} />
    </Screen>
  );
}
