"use client";

import Link from "next/link";
import { useState } from "react";

import { SuggestTimes } from "@/components/composed/journeys/messages/SuggestTimes";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { ago } from "@/lib/workspace/dates";
import { personById } from "@/lib/workspace/fixtures";
import { useMessages } from "@/lib/workspace/messages";
import { useRequests } from "@/lib/workspace/requests";
import type { IntroRequest } from "@/lib/workspace/types";

function Received({ r }: { r: IntroRequest }) {
  const { patch } = useRequests();
  const [times, setTimes] = useState(false);
  return (
    <li className="space-y-3 px-4 py-4">
      <div>
        <p className="font-sans-semibold text-ink">{r.fromName}</p>
        <p className="text-sm text-ink-muted">{r.fromHeadline}</p>
        <p className="text-xs text-ink-faint">Asked {ago(r.sentDaysAgo)}</p>
      </div>
      <div className="text-sm text-ink">
        <p className="text-ink-muted">Why InRoad suggested this</p>
        <Claim claim={r.why} />
      </div>
      <div className="text-sm text-ink">
        <p className="text-ink-muted">Their message</p>
        <p className="whitespace-pre-wrap">{r.message}</p>
      </div>
      {r.state === "Waiting" ? (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => {
              patch(r.id, { state: "Accepted", snoozed: false });
              setTimes(true);
            }}
          >
            Accept
          </Button>
          <Button
            size="sm"
            variant="quiet"
            onClick={() => patch(r.id, { state: "Did not go ahead" })}
          >
            Decline
          </Button>
          <Button size="sm" variant="ghost" onClick={() => patch(r.id, { snoozed: true })}>
            Not now
          </Button>
        </div>
      ) : null}
      {r.state === "Accepted" ? (
        <div className="space-y-2">
          <p role="status" className="text-sm text-success">
            You accepted. {r.fromName.split(" ")[0]} has been told yes.
          </p>
          {r.timesSent ? (
            <p className="text-sm text-ink-muted">You sent times. Waiting for their pick.</p>
          ) : times ? (
            <SuggestTimes
              name={r.fromName}
              tz="Asia/Karachi"
              onSend={() => patch(r.id, { timesSent: true })}
            />
          ) : (
            <Button size="sm" variant="quiet" onClick={() => setTimes(true)}>
              Suggest times
            </Button>
          )}
        </div>
      ) : null}
      {r.state === "Did not go ahead" ? (
        <p className="text-sm text-ink-muted">
          You declined. They were only told it did not go ahead.
        </p>
      ) : null}
    </li>
  );
}

function SentRow({ r }: { r: IntroRequest }) {
  const person = r.toPersonId ? personById(r.toPersonId) : undefined;
  const first = (r.toName ?? "").split(" ")[0] || "them";
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 px-4 py-4">
      <div className="min-w-0 flex-1">
        <p className="font-sans-semibold text-ink">{r.topic}</p>
        <p className="text-xs text-ink-faint">Sent {ago(r.sentDaysAgo)}</p>
        <p className="mt-1 text-sm text-ink">
          {r.state === "Looking" && "We are looking for the right person."}
          {r.state === "Waiting" && `Waiting for ${r.toName ?? "the person we found"} to answer.`}
          {r.state === "Accepted" && `${r.toName ?? "They"} accepted. You are introduced.`}
          {r.state === "Did not go ahead" && "It did not go ahead."}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge
          tone={
            r.state === "Accepted"
              ? "success"
              : r.state === "Did not go ahead"
                ? "neutral"
                : "amber"
          }
          dot
        >
          {r.state}
        </Badge>
        {r.state === "Accepted" && r.toPersonId ? (
          <Button size="xs" href={`/messages/new?person=${r.toPersonId}`}>
            Write to {first}
          </Button>
        ) : null}
        {person && r.state !== "Looking" && r.state !== "Did not go ahead" ? (
          <Button size="xs" variant="quiet" href={`/contacts/${person.id}`}>
            View
          </Button>
        ) : null}
      </div>
    </li>
  );
}

function RequestsBody() {
  const { requests, patch } = useRequests();
  const { email } = useMessages();
  const received = requests.filter((r) => r.toEmail === email);
  const sent = requests.filter((r) => r.fromEmail === email);
  const live = received.filter((r) => !r.snoozed);
  const later = received.filter((r) => r.snoozed && r.state === "Waiting");
  const [tab, setTab] = useState<"received" | "sent" | null>(null);
  const active = tab ?? (received.length > 0 || sent.length === 0 ? "received" : "sent");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <Tabs
          items={[
            { id: "received", label: "Received", count: live.length },
            { id: "sent", label: "Sent", count: sent.length },
          ]}
          activeId={active}
          onChange={(id) => setTab(id as "received" | "sent")}
        />
        <div className="mt-4">
          {active === "received" ? (
            live.length === 0 && later.length === 0 ? (
              <EmptyBlock title="No requests for you right now">
                When someone asks to meet you, with a strong reason, it shows here. You see only
                their name, headline and the reason.
              </EmptyBlock>
            ) : (
              <>
                {live.length > 0 ? (
                  <ul className="divide-y divide-line rounded-md border border-line">
                    {live.map((r) => (
                      <Received key={r.id} r={r} />
                    ))}
                  </ul>
                ) : null}
                {later.length > 0 ? (
                  <div className="mt-4">
                    <h2 className="text-sm font-sans-semibold text-ink">Not now</h2>
                    <ul className="mt-2 divide-y divide-line rounded-md border border-line">
                      {later.map((r) => (
                        <li
                          key={r.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <span className="text-ink">
                            {r.fromName}, {r.topic}
                          </span>
                          <Button
                            size="xs"
                            variant="quiet"
                            onClick={() => patch(r.id, { snoozed: false })}
                          >
                            Show again
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            )
          ) : sent.length === 0 ? (
            <EmptyBlock
              title="You have not asked for an introduction"
              action={
                <Button href="/contacts" size="sm" variant="quiet">
                  Find someone
                </Button>
              }
            >
              Open a person, choose How to connect, and ask on InRoad.
            </EmptyBlock>
          ) : (
            <ul className="divide-y divide-line rounded-md border border-line">
              {sent.map((r) => (
                <SentRow key={r.id} r={r} />
              ))}
            </ul>
          )}
        </div>
      </div>
      <aside className="space-y-4 rounded-md border border-line p-4 text-sm text-ink">
        <div>
          <h2 className="font-serif text-lg">What they can see before they accept</h2>
          <p className="mt-1 text-ink-muted">
            Your name, your headline and the reason InRoad suggested the introduction. Nothing else,
            until they accept.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-lg">Limits</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-muted">
            <li>Only strong reasons are sent.</li>
            <li>At most 3 requests a week.</li>
            <li>If someone declines, the person who asked only sees that it did not go ahead.</li>
          </ul>
        </div>
        <Link href="/contacts" className="underline underline-offset-4">
          Back to people
        </Link>
      </aside>
    </div>
  );
}

export function RequestsPage() {
  return (
    <Screen what="your requests">
      <PageTitle title="Requests" sub="Introductions you asked for and ones asked of you." />
      <RequestsBody />
    </Screen>
  );
}
