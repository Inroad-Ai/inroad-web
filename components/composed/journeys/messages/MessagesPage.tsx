"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { ago } from "@/lib/workspace/dates";
import { useMessages } from "@/lib/workspace/messages";
import { matchesFilter, sortThreads, type ThreadFilter } from "@/lib/workspace/messages-machine";

import { StatusTag } from "./StatusTag";

const FILTERS: ThreadFilter[] = ["All", "Replied", "Waiting", "Needs you"];

function MessagesBody() {
  const { threads } = useMessages();
  const [filter, setFilter] = useState<ThreadFilter>("All");

  if (threads.length === 0) {
    return (
      <EmptyBlock
        title="No messages yet"
        action={
          <Button href="/contacts" size="sm">
            Find someone to write to
          </Button>
        }
      >
        Every message starts as a draft you approve. Replies and follow-ups show up here.
      </EmptyBlock>
    );
  }

  const shown = sortThreads(threads.filter((t) => matchesFilter(t, filter)));
  const review = threads.filter((t) => t.status === "Ready for review").length;

  return (
    <div>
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
      {shown.length === 0 ? (
        <EmptyBlock
          title={`Nothing under ${filter}`}
          action={
            <Button variant="quiet" size="sm" onClick={() => setFilter("All")}>
              Show all
            </Button>
          }
        >
          Try another filter.
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {shown.map((t) => {
            const last = t.events[t.events.length - 1];
            return (
              <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Avatar name={t.personName} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/messages/${t.personId}`}
                    className="font-sans-semibold text-ink hover:underline"
                  >
                    {t.personName}
                  </Link>
                  <p className="truncate text-sm text-ink-muted">{t.personRole}</p>
                  <p className="truncate text-sm text-ink">{t.subject}</p>
                  {last ? (
                    <p className="text-xs text-ink-faint">
                      {last.text} {ago(last.daysAgo)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusTag status={t.status} />
                  {t.status === "Replied" ? (
                    <span className="flex gap-3 text-sm">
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
                      {t.status === "Ready for review" ? "Review" : "Open thread"}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function MessagesPage() {
  return (
    <Screen what="your messages">
      <PageTitle
        title="Messages"
        sub="Sent means you approved it and it went out. A reply stops follow-ups."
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
