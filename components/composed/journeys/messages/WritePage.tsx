"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Screen, EmptyBlock } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { dataSource } from "@/lib/data/flags";
import { usePeople } from "@/lib/data/people";
import { ALL_PEOPLE, personById } from "@/lib/workspace/fixtures";

import { LivePersonEditor } from "./LivePersonEditor";
import { buildDraft, useMessages, windowText } from "@/lib/workspace/messages";
import { edit, isLive, newDraft, submitForReview } from "@/lib/workspace/messages-machine";
import { useLookups } from "@/lib/workspace/people-state";

/**
 * The draft editor. On the writing page it sends the person on to Review. Inside the quick-write
 * drawer, `onSubmitted` keeps them where they were and `compact` stacks the sources underneath.
 */
function MockDraftEditor({
  personId,
  onSubmitted,
  compact = false,
}: {
  personId: string;
  onSubmitted?: (personName: string) => void;
  compact?: boolean;
}) {
  const router = useRouter();
  const m = useMessages();
  const [lookups] = useLookups();
  const person = personById(personId);
  const existing = m.byPerson(personId);
  const locked = existing && !isLive(existing);

  const initial = existing && isLive(existing) ? existing : null;
  const generated = person ? buildDraft(person, m.settings, m.senderName) : null;
  const [subject, setSubject] = useState(initial?.subject ?? generated?.subject ?? "");
  const [body, setBody] = useState(initial?.body ?? generated?.body ?? "");
  const [saved, setSaved] = useState(false);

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
        Pick someone from your people list and write from their page.
      </EmptyBlock>
    );
  }

  if (locked && existing) {
    return (
      <EmptyBlock
        title={`You have already written to ${person.name}`}
        action={
          <Button href={`/messages/${person.id}`} size="sm">
            Open the thread
          </Button>
        }
      >
        This thread is {existing.status.toLowerCase()}. Replies and follow-ups are handled there.
      </EmptyBlock>
    );
  }

  const email = person.email ?? lookups[person.id];
  const blocked = m.settings.neverContact.some(
    (n) => n.trim() && person.name.toLowerCase().includes(n.trim().toLowerCase()),
  );

  const upsert = (toReview: boolean) => {
    const base =
      existing && isLive(existing)
        ? edit(existing, { subject, body })
        : newDraft({
            owner: m.email,
            personId: person.id,
            personName: person.name,
            personRole: person.headline,
            subject,
            body,
            sources: generated?.sources ?? person.why,
            maxMessages: m.maxMessages,
            recipient: email?.address,
          });
    const next = toReview ? submitForReview({ ...base, status: "Draft" }) : base;
    m.add(next);
    return next;
  };

  return (
    <div
      className={compact ? "grid gap-6" : "grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}
    >
      <div className="space-y-4">
        <p className="text-sm text-ink">
          To <b>{person.name}</b>, {person.headline}.{" "}
          {email ? (
            <span className="text-ink-muted">
              {email.address} ({email.trust}, {email.provider})
            </span>
          ) : (
            <span className="text-ink-muted">
              No email looked up yet.{" "}
              <Link href={`/contacts/${person.id}`} className="underline underline-offset-4">
                Look it up on their page
              </Link>
            </span>
          )}
        </p>
        {blocked ? (
          <Notice tone="error" boxed>
            {person.name} is on your never-contact list. Remove them in Settings to write.
          </Notice>
        ) : null}
        <Field label="Subject" htmlFor="msg-subject">
          <Input id="msg-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field
          label="Message"
          htmlFor="msg-body"
          hint="This is a draft. Change anything. It only goes out after you approve it in Review."
        >
          <Textarea
            id="msg-body"
            className="min-h-64"
            value={body}
            onChange={(e) => {
              setSaved(false);
              setBody(e.target.value);
            }}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="quiet"
            size="sm"
            onClick={() => {
              upsert(false);
              setSaved(true);
            }}
          >
            Save draft
          </Button>
          <Button
            size="sm"
            disabled={blocked || !subject.trim() || !body.trim()}
            onClick={() => {
              upsert(true);
              if (onSubmitted) onSubmitted(person.name);
              else router.push("/messages/review");
            }}
          >
            Send to review
          </Button>
          {saved ? (
            <span role="status" className="text-sm text-success">
              Draft saved. Nothing has been sent.
            </span>
          ) : null}
        </div>
      </div>
      <aside className="space-y-4 rounded-md border border-line p-4">
        <div>
          <h2 className="font-serif text-lg text-ink">What this draft uses</h2>
          <ul className="mt-2 space-y-2 text-sm text-ink">
            {(generated?.sources ?? person.why).map((s, i) => (
              <li key={i}>
                <Claim claim={s} />
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-ink-muted">
          After you approve it, it goes in your sending window: {windowText(m.settings)}.
        </p>
      </aside>
    </div>
  );
}

export function DraftEditor(props: {
  personId: string;
  onSubmitted?: (personName: string) => void;
  compact?: boolean;
}) {
  if (dataSource("people") === "live") {
    return <LivePersonEditor personId={props.personId} compact={props.compact} />;
  }
  return <MockDraftEditor {...props} />;
}

function WriteBody() {
  const params = useSearchParams();
  const router = useRouter();
  const m = useMessages();
  const personId = params.get("person");
  const livePeople = usePeople();

  if (personId) return <DraftEditor key={personId} personId={personId} />;

  const live = dataSource("people") === "live";
  const options = (
    live ? (livePeople.status === "ready" ? livePeople.data : []) : ALL_PEOPLE
  ).filter((p) => {
    const t = m.byPerson(p.id);
    return !t || isLive(t);
  });

  if (options.length === 0) {
    return (
      <EmptyBlock
        title="Nobody to write to yet"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        Find someone worth writing to first.
      </EmptyBlock>
    );
  }

  return (
    <div className="max-w-md">
      <Field label="Who is this for?" htmlFor="msg-person">
        <Select
          id="msg-person"
          className="w-full"
          defaultValue=""
          onChange={(e) =>
            e.target.value && router.replace(`/messages/new?person=${e.target.value}`)
          }
        >
          <option value="" disabled>
            Choose a person
          </option>
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}, {p.headline}
            </option>
          ))}
        </Select>
      </Field>
      {m.threads.length > 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          Or continue a thread from{" "}
          <Link href="/messages" className="underline underline-offset-4">
            Messages
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

export function WritePage() {
  return (
    <Screen what="the writing page">
      <PageTitle
        title="Write"
        sub="Drafts are yours to change. Nothing sends without your approval."
      />
      <WriteBody />
    </Screen>
  );
}
