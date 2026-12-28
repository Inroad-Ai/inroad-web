"use client";

import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { addReminders, changeReminder, removeReminder } from "@/lib/data/founder-reminders";
import { dateValue, daysFrom, dueAt } from "@/lib/founder/reminders";
import type { Reminder } from "@/lib/founder/tasks";

/** A company or person a reminder can be about. */
export interface Subject {
  value: string;
  label: string;
  about: { person_id?: string; customer_key?: string; company?: string };
}

/** Sets a new reminder, or changes the date and note of one. */
export function ReminderDialog({
  goalId,
  reminder,
  subjects = [],
  onClose,
}: {
  goalId: string;
  reminder?: Reminder;
  subjects?: Subject[];
  onClose: () => void;
}) {
  const id = useId();
  const [who, setWho] = useState("");
  const [day, setDay] = useState(() =>
    dateValue(reminder ? new Date(reminder.due_at) : daysFrom(new Date(), 1)),
  );
  const [note, setNote] = useState(reminder?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const due = dueAt(day);

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setFailed(false);
    try {
      await work();
      onClose();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!due || !note.trim()) return;
    const about = subjects.find((each) => each.value === who)?.about;
    void run(() =>
      reminder
        ? changeReminder(goalId, reminder.id, { note, due_at: due })
        : addReminders(goalId, [{ ...about, note, due_at: due }]),
    );
  }

  return (
    <Modal open onClose={onClose} title={reminder ? "Change the reminder" : "Set a reminder"}>
      <form onSubmit={save} className="grid gap-4 text-sm">
        {!reminder && subjects.length ? (
          <label className="grid gap-1.5" htmlFor={`${id}-who`}>
            <span className="font-sans-semibold text-ink">About</span>
            <Select
              id={`${id}-who`}
              className="w-full [&>select]:w-full"
              value={who}
              onChange={(event) => setWho(event.target.value)}
            >
              <option value="">No one in particular</option>
              {subjects.map((each) => (
                <option key={each.value} value={each.value}>
                  {each.label}
                </option>
              ))}
            </Select>
          </label>
        ) : null}
        <label className="grid gap-1.5" htmlFor={`${id}-day`}>
          <span className="font-sans-semibold text-ink">Day</span>
          <Input
            id={`${id}-day`}
            type="date"
            required
            value={day}
            onChange={(event) => setDay(event.target.value)}
          />
        </label>
        <label className="grid gap-1.5" htmlFor={`${id}-note`}>
          <span className="font-sans-semibold text-ink">Note</span>
          <Input
            id={`${id}-note`}
            required
            maxLength={500}
            placeholder="For example: write again"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        {failed ? <Notice tone="error">Could not save it. Try again.</Notice> : null}
        <div className="flex flex-wrap justify-end gap-2">
          {reminder ? (
            <Button
              type="button"
              variant="ghost"
              className="mr-auto max-sm:h-11"
              disabled={busy}
              onClick={() => void run(() => removeReminder(goalId, reminder.id))}
            >
              Delete
            </Button>
          ) : null}
          <Button type="button" variant="quiet" className="max-sm:h-11" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="max-sm:h-11" loading={busy} disabled={!due}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}
