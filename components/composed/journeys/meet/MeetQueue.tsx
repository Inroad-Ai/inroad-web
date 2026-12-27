"use client";

import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import type { WaitingDraft } from "@/lib/api-client/client";
import { draftKey } from "@/lib/outreach/batch";

const SHOWN = 4;

function dayOf(iso: string): string {
  const date = new Date(iso);
  if (date.toDateString() === new Date().toDateString()) return "Today";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** The people whose messages wait, as cards. */
export function MeetQueue({
  items,
  currentKey,
  onPick,
}: {
  items: WaitingDraft[];
  currentKey: string;
  onPick: (draft: WaitingDraft) => void;
}) {
  const [all, setAll] = useState(false);
  if (items.length === 0) return null;
  // The chosen one is always on show, so the row never hides who is open.
  const shown = all
    ? items
    : items.filter((draft, index) => index < SHOWN || draftKey(draft) === currentKey);
  const rest = items.length - shown.length;

  return (
    <div className="flex flex-wrap gap-2.5">
      {shown.map((draft) => {
        const key = draftKey(draft);
        const on = key === currentKey;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(draft)}
            className={`flex min-h-14 items-center gap-2.5 rounded-md border-2 border-solid py-2 pl-3 pr-4 transition-colors duration-fast ${
              on
                ? "border-accent bg-accent-subtle"
                : "border-line bg-surface hover:bg-surface-raised"
            }`}
          >
            <Avatar name={draft.person_name} />
            <span>
              <span className="block text-sm font-sans-semibold text-ink">{draft.person_name}</span>
              <span className="block text-xs text-ink-muted">
                {draft.sequence_index > 0
                  ? `Follow-up ${draft.sequence_index}`
                  : dayOf(draft.created_at)}
              </span>
            </span>
          </button>
        );
      })}
      {rest > 0 ? (
        <button
          type="button"
          className="min-h-14 rounded-md border border-solid border-line bg-surface px-4 text-sm text-ink-muted"
          onClick={() => setAll(true)}
        >
          {rest} more
        </button>
      ) : null}
    </div>
  );
}
