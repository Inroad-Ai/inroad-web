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
  saveNoticeSettings,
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

const SWITCHES: { group: NoticeGroup; title: string; sub: string; byEmail?: string }[] = [
  {
    group: "answers",
    title: "Someone answers",
    sub: "Shown here",
    byEmail: "Right away, also by email",
  },
  { group: "companies", title: "A search finishes", sub: "Shown here" },
  {
    group: "everything",
    title: "Everything else",
    sub: "Calls and reminders",
    byEmail: "Calls and reminders, by email each morning",
  },
];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** What the current choices brought in the last seven days. */
function LastWeek({ emails, items }: { emails: number; items: Item[] }) {
  const since = Date.now() - WEEK_MS;
  const here = items.filter((item) => Date.parse(item.at) >= since).length;
  return (
    <Panel title="With these settings, last week">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        {[
          { count: emails, label: emails === 1 ? "email" : "emails" },
          { count: here, label: here === 1 ? "notice here" : "notices here" },
        ].map(({ count, label }) => (
          <div key={label} className="flex flex-col-reverse rounded-md bg-surface-raised p-3">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-lg font-sans-semibold text-ink">{count}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function Choice({
  title,
  sub,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  sub: string;
  checked: boolean;
  disabled: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-sans-semibold text-ink">{title}</p>
        <p className="text-ink-muted">{sub}</p>
      </div>
      <Switch label={title} checked={checked} disabled={disabled} onChange={onChange} />
    </li>
  );
}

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
          <div className="flex items-center justify-between gap-3 max-sm:w-full max-sm:pl-12">
            <span className="text-ink-muted">{when(item.at)}</span>
            <Button size="sm" variant="quiet" href={item.href}>
              {LOOK[item.kind].action}
            </Button>
          </div>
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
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
        <aside className="h-fit space-y-4">
          <Panel title="Tell me about">
            <ul className="grid gap-4 text-sm">
              {SWITCHES.map(({ group, title, sub, byEmail }) => (
                <Choice
                  key={group}
                  title={title}
                  sub={data.email_available && byEmail ? byEmail : sub}
                  checked={!data.muted.includes(group)}
                  disabled={busy}
                  onChange={(on) =>
                    void save(() =>
                      saveNoticeSettings(goalId, {
                        muted: on
                          ? data.muted.filter((each) => each !== group)
                          : [...data.muted, group],
                      }),
                    )
                  }
                />
              ))}
              {data.email_available ? (
                <Choice
                  title="At the weekend"
                  sub={
                    data.weekends ? "Emails on Saturday and Sunday too" : "No emails until Monday"
                  }
                  checked={data.weekends}
                  disabled={busy}
                  onChange={(on) => void save(() => saveNoticeSettings(goalId, { weekends: on }))}
                />
              ) : null}
            </ul>
          </Panel>
          {data.email_available ? (
            <LastWeek emails={data.emails_last_week} items={data.items} />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
