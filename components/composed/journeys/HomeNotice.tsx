"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { useMatch } from "@/lib/data/match";
import { closingLine } from "@/lib/data/match-closing";
import { useUserState } from "@/lib/workspace/store";

import { ProfileNudges } from "./ProfileNudges";

export interface Reminder {
  id: string;
  text: string;
  href: string;
  cta: string;
}

const NO_DISMISSED: string[] = [];

/** One notice at most, under the results: a search that failed, else one that finished,
 * else what would find more, else a plain reminder. */
export function HomeNotice({ reminder }: { reminder: Reminder }) {
  const match = useMatch();
  const [seen, setSeen] = useUserState<string | null>("home:searchSeen", null);
  const [dismissed, setDismissed] = useUserState<string[]>("nudgesDismissed", NO_DISMISSED);
  // Read once: the line's 24 hour window does not need to tick while the page is open.
  const [openedAt] = useState(() => Date.now());
  if (match.status === "loading") return null;

  if (match.status === "ready") {
    const { state, error, nudges } = match.data;
    if (state === "failed") {
      return (
        <p role="alert" className="rounded-md border border-line-strong px-4 py-3 text-sm text-ink">
          {error ?? "The search for jobs did not finish."}{" "}
          <Link href="/companies" className="underline underline-offset-4">
            Search again
          </Link>
        </p>
      );
    }
    const closing = closingLine(match.data, seen, openedAt);
    if (closing) {
      return (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line-strong px-4 py-3 text-sm text-ink"
        >
          <p className="min-w-0 flex-1">{closing.text}</p>
          <Button variant="ghost" size="sm" onClick={() => setSeen(closing.runId)}>
            Dismiss
          </Button>
        </div>
      );
    }
    if (state !== "running" && nudges.length > 0) return <ProfileNudges />;
  }

  if (dismissed.includes(reminder.id)) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
      <p className="text-sm text-ink">{reminder.text}</p>
      <div className="flex gap-2">
        <Button href={reminder.href} variant="quiet" size="xs">
          {reminder.cta}
        </Button>
        <Button variant="ghost" size="xs" onClick={() => setDismissed([...dismissed, reminder.id])}>
          Dismiss
        </Button>
      </div>
    </div>
  );
}
