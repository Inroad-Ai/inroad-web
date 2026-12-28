"use client";

import { useState } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { useDealCalls } from "@/lib/data/founder-deals";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { changeReminder, useReminders } from "@/lib/data/founder-reminders";
import { goingOut } from "@/lib/founder/daily";
import { dayLabel } from "@/lib/founder/reminders";
import { doneLately, headline, tasksFrom, weekCounts, type Task } from "@/lib/founder/tasks";

import { GoalGate, LoadingRows } from "../live/GoalGate";
import { ReminderDialog } from "./ReminderDialog";
import { contactSubjects } from "./subjects";

const BARS = ["h-1", "h-4", "h-8", "h-12", "h-16"];

function Row({
  task,
  onDone,
  onChange,
}: {
  task: Task;
  onDone: (task: Task) => void;
  onChange: (task: Task) => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-2 py-2 text-sm first:pt-0 last:pb-0 sm:gap-x-3">
      {task.reminder ? (
        <label className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={false}
            onChange={() => onDone(task)}
            aria-label={`Mark done: ${task.title}`}
          />
        </label>
      ) : (
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center">
          <span className="h-2 w-2 rounded-full bg-accent" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="break-words font-sans-semibold text-ink">{task.title}</p>
        {task.company ? <p className="break-words text-ink-muted">{task.company}</p> : null}
      </div>
      <div className="flex items-center justify-between gap-3 max-sm:w-full max-sm:py-1 max-sm:pl-12">
        <Badge tone={task.today ? "warning" : "neutral"}>
          {task.today ? "Today" : dayLabel(task.at)}
        </Badge>
        {task.href ? (
          <Button size="sm" variant={task.today ? "primary" : "quiet"} href={task.href}>
            {task.action}
          </Button>
        ) : (
          <Button size="sm" variant="quiet" onClick={() => onChange(task)}>
            {task.action}
          </Button>
        )}
      </div>
    </li>
  );
}

function Tasks({ goalId }: { goalId: string }) {
  const contacts = useFounderContacts(goalId);
  const calls = useDealCalls(goalId);
  const reminders = useReminders(goalId);
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<Task | null>(null);
  const [failed, setFailed] = useState(false);

  const header = (
    <PageHeader
      title="Tasks"
      icon="check"
      info="What waits for you: answers, emails, calls and your reminders."
      actions={
        <Button size="sm" variant="quiet" className="max-sm:h-11" onClick={() => setAdding(true)}>
          Add a task
        </Button>
      }
    />
  );

  if (contacts.status === "error" || calls.status === "error" || reminders.status === "error") {
    return (
      <>
        {header}
        <ErrorBlock
          what="your tasks"
          onRetry={() => {
            contacts.reload();
            calls.reload();
            reminders.reload();
          }}
        />
      </>
    );
  }
  if (contacts.status !== "ready" || calls.status !== "ready" || reminders.status !== "ready") {
    return (
      <>
        {header}
        <LoadingRows label="Loading tasks" />
      </>
    );
  }

  const tasks = tasksFrom(contacts.data, calls.data, reminders.data);
  const sends = goingOut(contacts.data);
  const week = weekCounts(
    tasks,
    sends.map((contact) => contact.scheduled_for ?? ""),
  );
  const most = Math.max(1, ...week.map((day) => day.count));
  const done = doneLately(contacts.data, reminders.data);

  async function markDone(task: Task) {
    if (!task.reminder) return;
    setFailed(false);
    try {
      await changeReminder(goalId, task.reminder.id, { done: true });
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="space-y-4">
      {header}
      <h2 className="text-xl font-sans-semibold text-ink sm:text-2xl">{headline(tasks)}</h2>
      {failed ? <Notice tone="error">Could not mark it done. Try again.</Notice> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-main-side">
        <div className="min-w-0 space-y-4">
          {tasks.length === 0 ? (
            <EmptyBlock title="Nothing waits for you">
              Answers, emails to read, calls and reminders show up here.
            </EmptyBlock>
          ) : null}
          {[true, false].map((today) => {
            const rows = tasks.filter((task) => task.today === today);
            return rows.length ? (
              <Panel key={String(today)} title={today ? "Today" : "Later"}>
                <ul className="divide-y divide-line">
                  {rows.map((task) => (
                    <Row key={task.key} task={task} onDone={markDone} onChange={setChanging} />
                  ))}
                </ul>
              </Panel>
            ) : null;
          })}
        </div>
        <aside className="h-fit space-y-4">
          {sends.length ? (
            <Panel title="We do these for you">
              <ul className="grid gap-3 text-sm">
                {sends.map((contact) => (
                  <li key={contact.person_id}>
                    <p className="break-words font-sans-semibold text-ink">
                      Send your email to {contact.name}
                    </p>
                    <p className="text-ink-muted">{dayLabel(contact.scheduled_for ?? "")}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
          <Panel title="Your week">
            <ul className="grid grid-cols-5 items-end gap-2 text-center text-xs">
              {week.map((day) => (
                <li key={day.day} className="grid justify-items-center gap-1">
                  <span className="text-ink">{day.count}</span>
                  <span
                    aria-hidden
                    className={`w-full rounded-sm ${day.today ? "bg-accent" : "bg-accent-subtle"} ${BARS[Math.ceil((day.count / most) * 4)]}`}
                  />
                  <span className="text-ink-muted">{day.day}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink-muted">Tasks for each day</p>
          </Panel>
          {done.length ? (
            <Panel title="Done lately">
              <ul className="grid gap-3 text-sm">
                {done.map((item) => (
                  <li key={item.key}>
                    <p className="break-words font-sans-semibold text-ink">{item.text}</p>
                    <p className="text-ink-muted">{dayLabel(item.at)}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </aside>
      </div>
      {adding ? (
        <ReminderDialog
          goalId={goalId}
          subjects={contactSubjects(contacts.data)}
          onClose={() => setAdding(false)}
        />
      ) : null}
      {changing?.reminder ? (
        <ReminderDialog
          goalId={goalId}
          reminder={changing.reminder}
          onClose={() => setChanging(null)}
        />
      ) : null}
    </div>
  );
}

export function FounderTasksPage() {
  return <GoalGate title="Tasks">{(goalId) => <Tasks goalId={goalId} />}</GoalGate>;
}
