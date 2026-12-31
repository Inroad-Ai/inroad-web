"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import type { FounderContact } from "@/lib/api-client/client";
import { changeReminder, useReminders } from "@/lib/data/founder-reminders";
import { companyKey } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";
import { dayLabel, isDueToday } from "@/lib/founder/reminders";

import { ReminderDialog, type Subject } from "../tasks/ReminderDialog";
import { contactSubjects } from "../tasks/subjects";

const SHOWN = 3;

/** The reminders that are due, and setting a new one. Sits under This week. */
export function HomeReminders({
  goalId,
  contacts,
  leads,
}: {
  goalId: string;
  contacts: FounderContact[];
  leads: Lead[];
}) {
  const reminders = useReminders(goalId);
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);
  const open = reminders.status === "ready" ? reminders.data.filter((r) => !r.done_at) : [];
  const due = open.filter((r) => isDueToday(r.due_at));
  const companies: Subject[] = leads
    .filter((lead) => !lead.contact)
    .map(({ customer }) => ({
      value: companyKey(customer),
      label: customer.name,
      about: { customer_key: companyKey(customer), company: customer.name },
    }));

  async function done(id: string) {
    setFailed(false);
    try {
      await changeReminder(goalId, id, { done: true });
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="mt-3 border-t border-line pt-3 text-sm">
      <h3 className="font-sans-semibold text-ink">Reminders</h3>
      {due.length ? (
        <ul className="mt-1 grid gap-1">
          {due.slice(0, SHOWN).map((reminder) => (
            <li key={reminder.id} className="flex items-center gap-2">
              <label className="grid h-11 w-8 shrink-0 cursor-pointer place-items-center">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={false}
                  onChange={() => void done(reminder.id)}
                  aria-label={`Mark done: ${reminder.note}`}
                />
              </label>
              <span className="min-w-0 flex-1 break-words text-ink">
                {reminder.note}
                {reminder.company ? (
                  <span className="text-ink-muted">, {reminder.company}</span>
                ) : null}
              </span>
              <span className="shrink-0 text-ink-muted">{dayLabel(reminder.due_at)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-ink-muted">
          {reminders.status === "error" ? "Reminders did not load." : "Nothing is due today."}
        </p>
      )}
      {failed ? (
        <p role="alert" className="mt-1 text-error">
          Could not mark it done. Try again.
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button size="sm" variant="quiet" className="max-sm:h-11" onClick={() => setAdding(true)}>
          Set a reminder
        </Button>
        {open.length ? (
          <Link href="/tasks" className="text-ink-muted underline touch:py-3">
            See all {open.length}
          </Link>
        ) : null}
      </div>
      {adding ? (
        <ReminderDialog
          goalId={goalId}
          subjects={[...contactSubjects(contacts), ...companies]}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </div>
  );
}
