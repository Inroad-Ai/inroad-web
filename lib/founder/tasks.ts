/** The founder's Tasks: what waits for them, read from the messages, the calls and the
 * reminders. Nothing is stored for a task; doing the thing takes it off the list. */

import type { FounderContact } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

import type { FounderCallSummary } from "./calls-api";
import { daysFrom, dateValue, isDueToday } from "./reminders";

export type Reminder = components["schemas"]["FounderReminderOut"];

export type TaskKind = "answer" | "email" | "call" | "outcome" | "reminder";

export interface Task {
  key: string;
  kind: TaskKind;
  title: string;
  company: string;
  /** The day it is for; today's tasks that have no date of their own carry now. */
  at: string;
  today: boolean;
  /** Where it is done; a reminder is done on the list itself. */
  href: string | null;
  action: string;
  reminder?: Reminder;
}

const MINUTES: Record<TaskKind, number> = {
  answer: 5,
  email: 3,
  call: 5,
  outcome: 3,
  reminder: 2,
};

const ORDER: TaskKind[] = ["answer", "outcome", "call", "reminder", "email"];

export function tasksFrom(
  contacts: FounderContact[],
  calls: FounderCallSummary[],
  reminders: Reminder[],
  now: Date = new Date(),
): Task[] {
  const byPerson = new Map(calls.map((call) => [call.person_id, call]));
  const tasks: Task[] = [];
  for (const contact of contacts) {
    const call = byPerson.get(contact.person_id);
    const base = { company: contact.customer.name, at: now.toISOString(), today: true };
    if (call?.meeting_status === "planned" && call.starts_at && !call.result) {
      const ahead = Date.parse(call.starts_at) > now.getTime();
      tasks.push({
        ...base,
        key: `call-${contact.person_id}`,
        kind: ahead ? "call" : "outcome",
        title: ahead
          ? `Prepare the call with ${contact.name}`
          : `Say how the call with ${contact.name} went`,
        at: call.starts_at,
        today: isDueToday(call.starts_at, now),
        href: `/companies/${contact.person_id}/prep`,
        action: ahead ? "Prepare the call" : "Say how it went",
      });
    } else if (contact.status === "replied" && !call?.meeting_status && !call?.result) {
      tasks.push({
        ...base,
        key: `answer-${contact.person_id}`,
        kind: "answer",
        title: `Answer ${contact.name}`,
        href: `/messages/${contact.person_id}/reply`,
        action: "Read my answer",
      });
    } else if (contact.status === "draft" && !call?.result) {
      tasks.push({
        ...base,
        key: `email-${contact.person_id}`,
        kind: "email",
        title: `Read the email to ${contact.name}`,
        href: `/messages/new?person=${contact.person_id}`,
        action: "Read the email",
      });
    }
  }
  for (const reminder of reminders) {
    if (reminder.done_at) continue;
    const today = isDueToday(reminder.due_at, now);
    tasks.push({
      key: `reminder-${reminder.id}`,
      kind: "reminder",
      title: reminder.note,
      company: reminder.company ?? "",
      at: reminder.due_at,
      today,
      href: null,
      action: "Change the date",
      reminder,
    });
  }
  return tasks.sort(
    (a, b) =>
      Number(b.today) - Number(a.today) ||
      (a.today
        ? ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)
        : Date.parse(a.at) - Date.parse(b.at)),
  );
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** "Three things today, about 12 minutes" */
export function headline(tasks: Task[]): string {
  const today = tasks.filter((task) => task.today);
  if (!today.length) return "Nothing to do today";
  const count = WORDS[today.length] ?? String(today.length);
  const minutes = today.reduce((sum, task) => sum + MINUTES[task.kind], 0);
  return `${count} ${today.length === 1 ? "thing" : "things"} today, about ${minutes} minutes`;
}

export interface DayCount {
  day: string;
  count: number;
  today: boolean;
}

/** How many dated things each day of this work week holds. Today also counts what has no
 * date of its own. */
export function weekCounts(tasks: Task[], sendTimes: string[], now: Date = new Date()): DayCount[] {
  const monday = -((now.getDay() + 6) % 7);
  const days = tasks
    .map((task) => new Date(task.today ? now.toISOString() : task.at))
    .concat(sendTimes.map((at) => new Date(at)))
    .map(dateValue);
  return [0, 1, 2, 3, 4].map((index) => {
    const date = daysFrom(now, monday + index);
    const value = dateValue(date);
    return {
      day: date.toLocaleDateString("en-GB", { weekday: "short" }),
      count: days.filter((each) => each === value).length,
      today: value === dateValue(now),
    };
  });
}

export interface DoneItem {
  key: string;
  text: string;
  at: string;
}

/** What the founder got done in the last few days, newest first. */
export function doneLately(
  contacts: FounderContact[],
  reminders: Reminder[],
  now: Date = new Date(),
  days = 4,
): DoneItem[] {
  const from = daysFrom(now, -days).setHours(0);
  const sent = contacts.flatMap((contact) =>
    contact.sent_at
      ? [
          {
            key: `sent-${contact.person_id}`,
            text: `You sent the email to ${contact.name}`,
            at: contact.sent_at,
          },
        ]
      : [],
  );
  const done = reminders.flatMap((reminder) =>
    reminder.done_at
      ? [{ key: `done-${reminder.id}`, text: reminder.note, at: reminder.done_at }]
      : [],
  );
  return [...sent, ...done]
    .filter((item) => Date.parse(item.at) >= from)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 5);
}
