"use client";

import Link from "next/link";
import { useState } from "react";

import { FounderMessagesList } from "@/components/composed/journeys/founder/live/FounderMessagesList";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";
import { usePagination } from "@/hooks/usePagination";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { withoutFounderContacts } from "@/lib/founder/outreach";
import { useGoals } from "@/lib/workspace/goals";
import { ago } from "@/lib/workspace/dates";
import { useMessages } from "@/lib/workspace/messages";
import { matchesFilter, sortThreads, type ThreadFilter } from "@/lib/workspace/messages-machine";

import { StatusTag } from "./StatusTag";

const FILTERS: ThreadFilter[] = ["All", "Needs you", "Scheduled", "Sent", "Replied"];

function gmailLink(threadId: string): string {
  return `https://mail.google.com/mail/u/0/#all/${threadId}`;
}

function when(iso: string): string {
  return new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function MessagesBody() {
  const { threads: allThreads, stats } = useMessages();
  const { active } = useGoals();
  const contacts = useFounderContacts(active?.journey === "founder" ? active.id : null);
  const founder = contacts.status === "ready" ? contacts.data : [];
  const threads = withoutFounderContacts(allThreads, founder);
  const [filter, setFilter] = useState<ThreadFilter>("All");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = sortThreads(
    threads.filter(
      (t) =>
        matchesFilter(t, filter) &&
        (!needle || `${t.personName} ${t.personRole} ${t.subject}`.toLowerCase().includes(needle)),
    ),
  );
  const paging = usePagination(shown, 10);

  if (threads.length === 0 && founder.length === 0) {
    return (
      <EmptyBlock
        title="No messages yet"
        action={
          <Button href="/contacts" size="sm">
            Find someone to write to
          </Button>
        }
      >
        Every message starts as a draft. Replies and follow-ups show up here.
      </EmptyBlock>
    );
  }

  const review = allThreads.filter((t) => t.status === "Ready for review").length;

  // A founder's own messages have their own tabs above; these are only for anyone else.
  if (threads.length === 0) return <FounderMessagesList contacts={founder} />;

  return (
    <div>
      <FounderMessagesList contacts={founder} />
      {founder.length > 0 ? (
        <h2 className="mb-3 font-display text-xl text-ink">Other messages</h2>
      ) : null}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={FILTERS.map((f) => ({
            id: f,
            label: f,
            count: threads.filter((t) => matchesFilter(t, f)).length,
          }))}
          activeId={filter}
          onChange={(id) => setFilter(id as ThreadFilter)}
        />
        {review > 0 ? (
          <Button href="/messages/review" variant="quiet" size="sm">
            Review {review} waiting
          </Button>
        ) : null}
      </div>
      {stats ? (
        <p className="mb-3 text-sm text-ink-muted">
          {stats.sentLast24h === 0
            ? "Nothing has gone out in the last 24 hours."
            : `${stats.sentLast24h} sent in the last 24 hours.`}{" "}
          {stats.scheduled > 0 ? `${stats.scheduled} waiting for their send time.` : null}
        </p>
      ) : null}
      <div className="mb-3 max-w-xs">
        <Input
          type="search"
          aria-label="Search messages"
          placeholder="Search by person or subject"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {shown.length === 0 ? (
        <EmptyBlock
          title={needle ? "No messages match" : `Nothing under ${filter}`}
          action={
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                setFilter("All");
                setQuery("");
              }}
            >
              Show all
            </Button>
          }
        >
          Try another filter.
        </EmptyBlock>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-md border border-line">
            {paging.pageItems.map((t) => {
              const last = t.events[t.events.length - 1];
              return (
                <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Avatar name={t.personName} />
                  <div className="min-w-[12rem] flex-1">
                    <Link
                      href={`/messages/${t.personId}`}
                      className="font-sans-semibold text-ink hover:underline"
                    >
                      {t.personName}
                    </Link>
                    <p className="truncate text-sm text-ink-muted">{t.personRole}</p>
                    <p className="truncate text-sm text-ink">{t.subject}</p>
                    {t.sendError ? (
                      <p className={`text-xs ${t.scheduledFor ? "text-ink-muted" : "text-danger"}`}>
                        {t.sendError}
                      </p>
                    ) : null}
                    {t.status === "Scheduled" && t.scheduledFor ? (
                      <p className="text-xs text-ink-muted">Goes out {when(t.scheduledFor)}</p>
                    ) : last ? (
                      <p className="text-xs text-ink-faint">
                        {last.text} {ago(last.daysAgo)}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusTag status={t.status} />
                    {t.status === "Replied" ? (
                      <span className="flex flex-wrap justify-end gap-3 text-sm">
                        {t.gmailThreadId ? (
                          <a
                            href={gmailLink(t.gmailThreadId)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-4"
                          >
                            Open their reply in Gmail
                          </a>
                        ) : null}
                        <Link
                          href={`/messages/${t.personId}?do=times`}
                          className="underline underline-offset-4"
                        >
                          Suggest times
                        </Link>
                        <Link
                          href={`/messages/${t.personId}?do=reply`}
                          className="underline underline-offset-4"
                        >
                          Write my own reply
                        </Link>
                      </span>
                    ) : (
                      <Link
                        href={
                          t.status === "Ready for review"
                            ? "/messages/review"
                            : `/messages/${t.personId}`
                        }
                        className="text-sm underline underline-offset-4"
                      >
                        {t.status === "Ready for review"
                          ? "Review"
                          : t.status === "Scheduled"
                            ? "Change the time"
                            : "Open thread"}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination {...paging} onChange={paging.setPage} />
        </>
      )}
    </div>
  );
}

export function MessagesPage() {
  return (
    <Screen>
      <PageTitle
        title="Messages"
        sub="Every message you started. Inroad checks your Gmail for replies every 30 minutes."
        actions={
          <Button href="/messages/new" size="sm">
            Write
          </Button>
        }
      />
      <MessagesBody />
    </Screen>
  );
}
