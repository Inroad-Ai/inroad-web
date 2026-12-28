"use client";

import { useState } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Switch } from "@/components/ui/Switch";
import { Ic } from "@/components/ui/kit";
import {
  markNoticesRead,
  muteNotices,
  useNotices,
  type NoticeGroup,
  type Notice as Item,
} from "@/lib/data/founder-reminders";
import { dayLabel } from "@/lib/founder/reminders";

import { LoadingRows } from "../live/GoalGate";

const LOOK: Record<Item["kind"], { icon: string; action: string }> = {
  reply: { icon: "mail", action: "Read my answer" },
  search: { icon: "building", action: "See companies" },
  call: { icon: "clock", action: "Prepare the call" },
  reminder: { icon: "bell", action: "See the task" },
  send: { icon: "mail", action: "Read the email" },
};

const SWITCHES: { group: NoticeGroup; title: string; sub: string }[] = [
  { group: "answers", title: "Someone answers", sub: "Shown here" },
  { group: "companies", title: "A search finishes", sub: "Shown here" },
  { group: "everything", title: "Everything else", sub: "Calls and reminders" },
];

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** The time for today's, the day for the rest. */
const when = (iso: string) => (dayLabel(iso) === "Today" ? clock(iso) : dayLabel(iso));

function Rows({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li
          key={item.key}
          className="flex flex-wrap items-center gap-3 py-3 text-sm first:pt-0 last:pb-0"
        >
          <span
            aria-hidden
            className={`h-2 w-2 shrink-0 rounded-full ${item.unread ? "bg-accent" : ""}`}
          />
          <span aria-hidden className="shrink-0 text-ink-muted">
            <Ic n={LOOK[item.kind].icon} size="s" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words font-sans-semibold text-ink">
              {item.unread ? <span className="sr-only">Unread: </span> : null}
              {item.title}
            </p>
            {item.detail ? <p className="break-words text-ink-muted">{item.detail}</p> : null}
          </div>
          <span className="text-ink-muted">{when(item.at)}</span>
          <Button size="sm" variant="quiet" className="max-sm:h-11" href={item.href}>
            {LOOK[item.kind].action}
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function FounderNotificationsPage({ goalId }: { goalId: string }) {
  const notices = useNotices(goalId);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const data = notices.status === "ready" ? notices.data : null;

  async function save(work: () => Promise<unknown>) {
    setBusy(true);
    setFailed(false);
    try {
      await work();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <PageHeader
      title="Notifications"
      icon="bell"
      info="Answers, finished searches, booked calls and reminders."
      actions={
        <Button
          size="sm"
          variant="quiet"
          className="max-sm:h-11"
          disabled={!data?.unread_count || busy}
          onClick={() => void save(() => markNoticesRead(goalId))}
        >
          Mark all as read
        </Button>
      }
    />
  );

  if (notices.status === "error") {
    return (
      <>
        {header}
        <ErrorBlock what="your notifications" onRetry={notices.reload} />
      </>
    );
  }
  if (!data) {
    return (
      <>
        {header}
        <LoadingRows label="Loading notifications" />
      </>
    );
  }

  return (
    <div className="space-y-4">
      {header}
      {failed ? <Notice tone="error">Could not save. Try again.</Notice> : null}
      <div className="grid gap-4 lg:grid-cols-main-side">
        <div className="min-w-0 space-y-4">
          {data.items.length ? (
            <Panel>
              <Rows items={data.items} />
            </Panel>
          ) : (
            <EmptyBlock title="Nothing new">
              We tell you here when someone answers, a search finishes or a reminder is due.
            </EmptyBlock>
          )}
          {data.upcoming.length ? (
            <Panel title="What reaches you next">
              <Rows items={data.upcoming} />
            </Panel>
          ) : null}
        </div>
        <aside className="h-fit">
          <Panel title="Tell me about">
            <ul className="grid gap-4 text-sm">
              {SWITCHES.map(({ group, title, sub }) => (
                <li key={group} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-sans-semibold text-ink">{title}</p>
                    <p className="text-ink-muted">{sub}</p>
                  </div>
                  <Switch
                    label={title}
                    checked={!data.muted.includes(group)}
                    disabled={busy}
                    onChange={(on) =>
                      void save(() =>
                        muteNotices(
                          goalId,
                          on ? data.muted.filter((each) => each !== group) : [...data.muted, group],
                        ),
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
