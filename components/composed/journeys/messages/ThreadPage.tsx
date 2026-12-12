"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { ago } from "@/lib/workspace/dates";
import { dataSource } from "@/lib/data/flags";
import { personById } from "@/lib/workspace/fixtures";

import { LiveThread } from "./LiveThread";
import { useMessages } from "@/lib/workspace/messages";
import {
  draftFollowUp,
  logOwnReply,
  markNoReply,
  send,
  stop,
  type Thread,
} from "@/lib/workspace/messages-machine";

import { StatusTag } from "./StatusTag";
import { SuggestTimes } from "./SuggestTimes";

function ownReply(t: Thread) {
  return `Hi ${t.personName.split(" ")[0]},\n\nThank you for replying. `;
}

function sequenceLine(t: Thread): string {
  const { sent, max, active } = t.sequence;
  if (sent === 0) return "Not sent yet. No follow-ups are scheduled.";
  if (active) return `${sent} of up to ${max} messages sent. Follow-ups are on.`;
  if (t.status === "Replied") return `${sent} sent. Follow-ups stopped because they replied.`;
  if (t.status === "Bounced") return `${sent} sent. Follow-ups stopped because the email bounced.`;
  if (sent >= max) return `${sent} of ${max} messages sent. The sequence is finished.`;
  return `${sent} sent. Follow-ups stopped.`;
}

function ThreadBody({ personId }: { personId: string }) {
  const params = useSearchParams();
  const m = useMessages();
  const t = m.byPerson(personId);
  const person = personById(personId);
  const intent = params.get("do");
  const [mode, setMode] = useState<"times" | "reply" | null>(
    intent === "reply" ? "reply" : intent === "times" ? "times" : null,
  );
  const [own, setOwn] = useState<string | null>(null);
  const [note, setNote] = useState("");

  if (!t) {
    return (
      <EmptyBlock
        title="No thread with this person yet"
        action={
          <Button href={person ? `/messages/new?person=${personId}` : "/messages"} size="sm">
            {person ? `Write to ${person.name}` : "Open messages"}
          </Button>
        }
      >
        A thread starts when you save a draft.
      </EmptyBlock>
    );
  }

  const first = t.personName.split(" ")[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <StatusTag status={t.status} />
          <span className="text-sm text-ink-muted">{sequenceLine(t)}</span>
        </div>

        {t.asSent.map((s, i) => (
          <section key={i} className="rounded-md border border-line p-4">
            <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
              As sent {ago(s.daysAgo)}
            </p>
            <p className="mt-1 text-sm font-sans-semibold text-ink">{s.subject}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{s.body}</p>
          </section>
        ))}

        {t.status === "Draft" || t.status === "Ready for review" || t.status === "Approved" ? (
          <section className="rounded-md border border-dashed border-line-strong p-4">
            <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
              {t.followUp ? "Follow-up, not sent" : "Draft, not sent"}
            </p>
            <p className="mt-1 text-sm font-sans-semibold text-ink">{t.subject}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{t.body}</p>
          </section>
        ) : null}

        {t.status === "Bounced" ? (
          <section className="rounded-md bg-muted-rose-subtle p-4">
            <p className="font-sans-semibold text-ink">The email bounced.</p>
            {t.suggestion ? (
              <>
                <p className="mt-1 text-sm text-ink">
                  We suggest <b>{t.suggestion.name}</b> instead. {t.suggestion.why} A new draft is
                  waiting for your review.
                </p>
                <Button href="/messages/review" size="sm" className="mt-3">
                  Review the new draft
                </Button>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink">
                We found no one else to suggest yet. We will say so here when that changes.
              </p>
            )}
          </section>
        ) : null}

        {t.status === "Replied" ? (
          <section id="times" className="space-y-3">
            <p className="text-sm text-ink">
              {first} replied. Follow-ups have stopped. Choose how to answer.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={mode === "times" ? "primary" : "quiet"}
                onClick={() => setMode("times")}
              >
                Suggest times
              </Button>
              <Button
                size="sm"
                variant={mode === "reply" ? "primary" : "quiet"}
                onClick={() => setMode("reply")}
              >
                Write my own reply
              </Button>
            </div>
            {mode === "times" ? (
              <SuggestTimes
                name={t.personName}
                tz={person?.tz}
                onSend={(text) => m.update(personId, (x) => logOwnReply(x, text))}
              />
            ) : null}
            {mode === "reply" ? (
              <div className="space-y-3">
                <Textarea
                  aria-label="Your reply"
                  className="min-h-40"
                  value={own ?? ownReply(t)}
                  onChange={(e) => setOwn(e.target.value)}
                />
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    disabled={!(own ?? ownReply(t)).trim()}
                    onClick={() => {
                      m.update(personId, (x) => logOwnReply(x, own ?? ownReply(t)));
                      setOwn(null);
                      setMode(null);
                      setNote("Reply sent.");
                    }}
                  >
                    Send reply
                  </Button>
                  <span className="text-xs text-ink-muted">
                    Nothing is sent until you press Send.
                  </span>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {t.status === "Follow-up due" ? (
            <Button
              size="sm"
              onClick={() => {
                m.update(personId, (x) =>
                  draftFollowUp(x, {
                    subject: `Re: ${x.subject}`,
                    body: `Hi ${first},\n\nA short follow-up in case my earlier note got buried. I would still value a short conversation, and I understand if now is not the time.\n\n${m.senderName}`,
                  }),
                );
                setNote("Follow-up drafted. Approve it in Review before it goes.");
              }}
            >
              Review follow-up
            </Button>
          ) : null}
          {t.status === "Ready for review" ? (
            <Button href="/messages/review" size="sm">
              Open in Review
            </Button>
          ) : null}
          {t.status === "Approved" ? (
            <Button size="sm" onClick={() => m.update(personId, send)}>
              Send now
            </Button>
          ) : null}
          {t.status === "Draft" ? (
            <Button href={`/messages/new?person=${personId}`} size="sm">
              Edit draft
            </Button>
          ) : null}
          {t.status === "Sent" || t.status === "Follow-up due" ? (
            <Button size="sm" variant="quiet" onClick={() => m.update(personId, markNoReply)}>
              Mark no reply
            </Button>
          ) : null}
          {["Sent", "Follow-up due", "Ready for review", "Approved", "Draft"].includes(t.status) ? (
            <Button size="sm" variant="ghost" onClick={() => m.update(personId, stop)}>
              Stop sequence
            </Button>
          ) : null}
          <Button href={`/contacts/${personId}`} size="sm" variant="ghost">
            View person
          </Button>
        </div>
        {note ? (
          <p role="status" className="text-sm text-success">
            {note}
          </p>
        ) : null}
      </div>

      <aside>
        <h2 className="font-serif text-lg text-ink">Activity</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Observed means we saw it happen. Inferred means we worked it out.
        </p>
        <ol className="mt-3 space-y-3 border-l border-line pl-4">
          {t.events.map((e) => (
            <li key={e.id} className="text-sm">
              <p className="text-ink">{e.text}</p>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-ink-faint">
                {ago(e.daysAgo)}
                {e.tag === "Inferred" ? (
                  <Provenance kind="inferred" label="Inferred" />
                ) : (
                  <Badge tone="neutral">Observed</Badge>
                )}
              </p>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

export function ThreadPage() {
  const { personId } = useParams<{ personId: string }>();
  const { threads } = useMessages();
  const t = threads.find((x) => x.personId === personId);
  return (
    <Screen what="this thread">
      <PageTitle
        title={t ? t.personName : "Thread"}
        sub={
          t ? (
            <>
              {t.personRole}.{" "}
              <Link href="/messages" className="underline underline-offset-4">
                All messages
              </Link>
            </>
          ) : undefined
        }
      />
      {dataSource("people") === "live" ? (
        <LiveThread personId={personId} />
      ) : (
        <ThreadBody personId={personId} />
      )}
    </Screen>
  );
}
