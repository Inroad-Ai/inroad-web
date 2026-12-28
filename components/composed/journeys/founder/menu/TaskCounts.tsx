"use client";

import { useEffect } from "react";

import { useDealCalls } from "@/lib/data/founder-deals";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useNotices, useReminders } from "@/lib/data/founder-reminders";
import { tasksFrom } from "@/lib/founder/tasks";
import { useGoals } from "@/lib/workspace/goals";

const POLL_MS = 60_000;

function TaskCount({ goalId }: { goalId: string }) {
  const contacts = useFounderContacts(goalId);
  const calls = useDealCalls(goalId);
  const reminders = useReminders(goalId);
  if (contacts.status !== "ready" || calls.status !== "ready" || reminders.status !== "ready") {
    return null;
  }
  const count = tasksFrom(contacts.data, calls.data, reminders.data).filter((t) => t.today).length;
  return count ? (
    <span className="n ml-auto text-xs text-ink-muted">
      {count}
      <span className="sr-only"> for today</span>
    </span>
  ) : null;
}

function UnreadCount({ goalId }: { goalId: string }) {
  const notices = useNotices(goalId);
  const { reload } = notices;
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [reload]);
  const count = notices.status === "ready" ? notices.data.unread_count : 0;
  return count ? (
    <span className="n red">
      {count}
      <span className="sr-only"> unread</span>
    </span>
  ) : null;
}

/** The number beside Tasks and Notifications in the founder menu. */
export function FounderDayCount({ of }: { of: "founder-tasks" | "founder-notices" }) {
  const { active } = useGoals();
  if (active?.journey !== "founder") return null;
  return of === "founder-tasks" ? (
    <TaskCount goalId={active.id} />
  ) : (
    <UnreadCount goalId={active.id} />
  );
}
