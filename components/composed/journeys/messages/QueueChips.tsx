"use client";

import { useState } from "react";

import type { WaitingDraft } from "@/lib/api-client/client";
import { draftKey } from "@/lib/outreach/batch";

const SHOWN = 4;

function dayOf(iso: string): string {
  const date = new Date(iso);
  if (date.toDateString() === new Date().toDateString()) return "Today";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function QueueChips({
  items,
  founder,
  currentKey,
  onPick,
}: {
  items: WaitingDraft[];
  founder: boolean;
  currentKey: string | null;
  onPick: (draft: WaitingDraft) => void;
}) {
  const [all, setAll] = useState(false);
  if (items.length === 0) return null;
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <div className="flex flex-wrap gap-2">
      {shown.map((draft) => {
        const key = draftKey(draft);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={key === currentKey}
            onClick={() => onPick(draft)}
            className={`rounded-md border px-3 py-1.5 text-left text-sm ${
              key === currentKey
                ? "border-accent-line bg-accent-subtle"
                : "border-line bg-surface hover:bg-surface-raised"
            }`}
          >
            <span className="block font-sans-semibold text-ink">
              {(founder && draft.company_name) || draft.person_name}
            </span>
            <span className="block text-xs text-ink-muted">
              {draft.sequence_index > 0
                ? `Follow-up ${draft.sequence_index}`
                : dayOf(draft.created_at)}
            </span>
          </button>
        );
      })}
      {!all && items.length > SHOWN ? (
        <button
          type="button"
          className="rounded-md border border-line px-3 py-1.5 text-sm text-ink-muted"
          onClick={() => setAll(true)}
        >
          {items.length - SHOWN} more
        </button>
      ) : null}
    </div>
  );
}
