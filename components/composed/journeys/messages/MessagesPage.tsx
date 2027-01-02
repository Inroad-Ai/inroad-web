"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { FounderEmailsPage } from "@/components/composed/journeys/founder/emails/FounderEmailsPage";
import { FounderMessagesList } from "@/components/composed/journeys/founder/live/FounderMessagesList";
import { MeetMessagesPage } from "@/components/composed/journeys/meet/MeetMessagesPage";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { usePagination } from "@/hooks/usePagination";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useLiveReview } from "@/lib/data/review";
import { withoutFounderContacts } from "@/lib/founder/outreach";
import { useGoals } from "@/lib/workspace/goals";
import { ago } from "@/lib/workspace/dates";
import { useMessages } from "@/lib/workspace/messages";
import { matchesFilter, sortThreads, type ThreadFilter } from "@/lib/workspace/messages-machine";

import { StatusTag } from "./StatusTag";
import { messageWords } from "./words";
import { Writer } from "./Writer";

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
  const isFounder = active?.journey === "founder";
  const contacts = useFounderContacts(isFounder ? active.id : null);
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

  if (isFounder && threads.length === 0) {
    if (contacts.status === "loading") return <Skeleton className="h-64 rounded-card" />;
    if (contacts.status === "error") {
      return <ErrorBlock what="your emails" message={contacts.message} onRetry={contacts.reload} />;
    }
  }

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

  // A founder's own messages have their own tabs above; these are only for anyone else.
  if (threads.length === 0) return <FounderMessagesList contacts={founder} />;

  return (
    <div>
      <FounderMessagesList contacts={founder} />
      {founder.length > 0 ? (
        <h2 className="mb-3 text-base font-sans-semibold text-ink">Other messages</h2>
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
      </div>
      {stats ? (
        <p className="mb-3 text-sm text-ink-muted">
          {stats.sentLast24h === 0
            ? "Nothing has gone out in the last 24 hours."
            : `${stats.sentLast24h} sent in the last 24 hours.`}{" "}
          {stats.scheduled > 0 ? `${stats.scheduled} waiting for their send time.` : null}
        </p>
      ) : null}
      <div className="mb-3 sm:max-w-xs">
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
                      </span>
                    ) : (
                      <Link
                        href={
                          t.status === "Ready for review"
                            ? `/messages/new?person=${t.personId}`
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
  const router = useRouter();
  const view = useSearchParams().get("view") === "all" ? "all" : "write";
  const { journey, goalsLoaded, goalsFailed } = useGoals();
  const { items } = useLiveReview();
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64 rounded-card" />;
  // Meet people reads one message at a time in its own look; "All messages" stays as it is.
  if (journey === "meet_people" && view === "write") return <MeetMessagesPage />;
  if (journey === "founder" && view === "write") return <FounderEmailsPage />;
  return (
    <Screen>
      <PageHeader
        title={messageWords(journey).title}
        icon="mail"
        info="Introlee checks your Gmail for replies every 30 minutes."
        actions={
          <Button
            href={journey === "meet_people" ? "/writing" : "/settings#sending"}
            variant="quiet"
            size="sm"
          >
            How we write
          </Button>
        }
      />
      <div className="mb-5">
        <Tabs
          variant="underline"
          items={[
            { id: "write", label: "To read", count: items.length },
            { id: "all", label: "All messages" },
          ]}
          activeId={view}
          onChange={(id) => router.replace(id === "all" ? "/messages?view=all" : "/messages")}
        />
      </div>
      {view === "all" ? <MessagesBody /> : <Writer />}
    </Screen>
  );
}
