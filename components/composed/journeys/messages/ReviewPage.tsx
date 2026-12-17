"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { TwoPane } from "@/components/composed/workspace/TwoPane";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { dataSource } from "@/lib/data/flags";
import { useLiveReview } from "@/lib/data/review";
import { useMessages, windowText } from "@/lib/workspace/messages";
import { approve, edit, reject, send, type Thread } from "@/lib/workspace/messages-machine";
import { useLookups } from "@/lib/workspace/people-state";

import { StatusTag } from "./StatusTag";

function Detail({
  thread,
  onBack,
  onApprove,
  onSend,
  onSkip,
  onSave,
  windowLabel,
  to,
}: {
  thread: Thread;
  onBack: () => void;
  onApprove: () => void;
  onSend: () => void;
  onSkip: () => void;
  onSave: (next: { subject: string; body: string }) => void;
  windowLabel: string;
  to: string;
}) {
  const [editing, setEditing] = useState(false);
  const [subject, setSubject] = useState(thread.subject);
  const [body, setBody] = useState(thread.body);

  return (
    <div className="rounded-md border border-line-strong p-5">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 text-sm text-ink-muted underline underline-offset-4 lg:hidden"
      >
        Back to the queue
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl text-ink">{thread.personName}</h2>
        <StatusTag status={thread.status} />
      </div>
      <dl className="mt-3 grid gap-1 text-sm">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-ink-muted">To</dt>
          <dd className="text-ink">{to}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-ink-muted">Subject</dt>
          <dd className="text-ink">
            {thread.followUp ? "Follow-up: " : ""}
            {thread.subject}
          </dd>
        </div>
      </dl>
      {editing ? (
        <div className="mt-4 space-y-3">
          <Input
            aria-label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Textarea
            aria-label="Message"
            className="min-h-56"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={!subject.trim() || !body.trim()}
              onClick={() => {
                onSave({ subject, body });
                setEditing(false);
              }}
            >
              Save changes
            </Button>
            <Button
              size="sm"
              variant="quiet"
              onClick={() => {
                setSubject(thread.subject);
                setBody(thread.body);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-4 whitespace-pre-wrap rounded-nest bg-surface-raised p-4 text-sm text-ink">
          {thread.body}
        </p>
      )}
      <div className="mt-4">
        <h3 className="text-sm font-sans-semibold text-ink">Where the facts come from</h3>
        <ul className="mt-2 space-y-2 text-sm text-ink">
          {thread.sources.map((s, i) => (
            <li key={i}>
              <Claim claim={s} />
            </li>
          ))}
        </ul>
      </div>
      {thread.status === "Approved" ? (
        <p className="mt-4 text-sm text-ink-muted">
          Approved. It goes out in your sending window, {windowLabel}. You can send it now instead.
        </p>
      ) : null}
      {!editing ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {thread.status === "Ready for review" ? (
            <Button size="sm" onClick={onApprove}>
              Approve
            </Button>
          ) : (
            <Button size="sm" onClick={onSend}>
              Send now
            </Button>
          )}
          <Button size="sm" variant="quiet" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={onSkip}>
            Skip
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function ReviewBody() {
  const m = useMessages();
  const [lookups] = useLookups();
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const queue = m.threads.filter((t) => t.status === "Ready for review" || t.status === "Approved");
  const review = queue.filter((t) => t.status === "Ready for review");
  const approved = queue.filter((t) => t.status === "Approved");
  const current = queue.find((t) => t.personId === selected) ?? queue[0];
  const wl = windowText(m.settings);

  const toOf = (t: Thread) => {
    const e = lookups[t.personId];
    return `${t.personName}, ${t.personRole}${e ? `. ${e.address} (${e.trust})` : ". No email looked up yet"}`;
  };

  if (queue.length === 0) {
    return (
      <EmptyBlock
        title="Nothing is waiting for you"
        action={
          <Button href="/messages" variant="quiet" size="sm">
            Open messages
          </Button>
        }
      >
        Drafts you send to review show up here. Nothing leaves without your approval.
      </EmptyBlock>
    );
  }

  const approveMany = (ids: string[]) => {
    m.replaceAll(m.threads.map((t) => (ids.includes(t.personId) ? approve(t) : t)));
    setChecked([]);
    setNote(`${ids.length} approved. They go out ${wl}.`);
  };

  const list = (
    <div>
      <ul className="divide-y divide-line rounded-md border border-line">
        {queue.map((t) => (
          <li key={t.personId} className="flex items-start gap-3 px-3 py-3">
            {t.status === "Ready for review" ? (
              <input
                type="checkbox"
                aria-label={`Select ${t.personName}`}
                className="mt-1"
                checked={checked.includes(t.personId)}
                onChange={(e) =>
                  setChecked((c) =>
                    e.target.checked ? [...c, t.personId] : c.filter((x) => x !== t.personId),
                  )
                }
              />
            ) : (
              <span className="w-4" />
            )}
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => {
                setSelected(t.personId);
                setOpen(true);
              }}
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-sans-semibold text-ink">{t.personName}</span>
                <StatusTag status={t.status} />
              </span>
              <span className="mt-0.5 block truncate text-sm text-ink-muted">{t.subject}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" disabled={checked.length === 0} onClick={() => approveMany(checked)}>
          Approve all checked ({checked.length})
        </Button>
        {review.length > 1 ? (
          <Button
            size="sm"
            variant="quiet"
            onClick={() =>
              setChecked(checked.length === review.length ? [] : review.map((t) => t.personId))
            }
          >
            {checked.length === review.length ? "Clear checks" : "Check all"}
          </Button>
        ) : null}
        {approved.length > 0 ? (
          <Button
            size="sm"
            variant="quiet"
            onClick={() => {
              m.replaceAll(m.threads.map((t) => (t.status === "Approved" ? send(t) : t)));
              setNote(`${approved.length} sent.`);
            }}
          >
            Send {approved.length} approved now
          </Button>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        Approved messages go out {wl}, up to {m.settings.perDay} new people a day.
      </p>
      {note ? (
        <p role="status" className="mt-2 text-sm text-success">
          {note}
        </p>
      ) : null}
    </div>
  );

  const detail = current ? (
    <Detail
      key={`${current.personId}:${current.status}:${current.body.length}`}
      thread={current}
      to={toOf(current)}
      windowLabel={wl}
      onBack={() => setOpen(false)}
      onApprove={() => {
        m.update(current.personId, approve);
        setNote(`Approved for ${current.personName}. It goes out ${wl}.`);
      }}
      onSend={() => {
        m.update(current.personId, send);
        setNote(`Sent to ${current.personName}.`);
        setOpen(false);
      }}
      onSkip={() => {
        m.update(current.personId, reject);
        setNote(`Skipped. ${current.personName} is back in drafts.`);
        setOpen(false);
      }}
      onSave={(next) => m.update(current.personId, (t) => edit(t, next))}
    />
  ) : null;

  return <TwoPane list={list} detail={detail} detailOpen={open} />;
}

/** Live mode: the drafts the agents and the person made, each opened on its
 * person's page, where it is edited and sent. Nothing is sent from here. */
function LiveReview() {
  const { items, loaded } = useLiveReview();
  if (!loaded) return <p className="text-sm text-ink-muted">Loading your drafts…</p>;
  if (items.length === 0) {
    return (
      <EmptyBlock
        title="Nothing is waiting for you"
        action={
          <Button href="/messages" variant="quiet" size="sm">
            Open messages
          </Button>
        }
      >
        Drafts appear here when Inroad writes them for you.
      </EmptyBlock>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-md border border-line bg-surface">
      {items.map((d) => (
        <li key={`${d.person_id}-${d.sequence_index}`} className="p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-ink">
              <span className="font-sans-semibold">{d.person_name}</span>
              {d.person_title ? <span className="text-ink-muted">, {d.person_title}</span> : null}
              {d.company_name || d.company_domain ? (
                <span className="text-ink-muted"> at {d.company_name || d.company_domain}</span>
              ) : null}
            </p>
            <span className="text-xs text-ink-muted">
              {d.sequence_index === 0 ? "First message" : `Follow-up ${d.sequence_index}`}
            </span>
          </div>
          {d.subject ? (
            <p className="mt-2 text-sm font-sans-semibold text-ink">{d.subject}</p>
          ) : null}
          <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-ink-muted">{d.body}</p>
          <div className="mt-3">
            <Button href={`/messages/${d.person_id}`} size="sm">
              Read and send
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReviewPage() {
  return (
    <Screen what="your review queue">
      <PageTitle
        title="Review"
        sub={
          <>
            Read each message before it goes.{" "}
            <Link href="/messages" className="underline underline-offset-4">
              All messages
            </Link>
          </>
        }
      />
      {dataSource("people") === "live" ? <LiveReview /> : <ReviewBody />}
    </Screen>
  );
}
