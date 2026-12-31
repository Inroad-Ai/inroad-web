"use client";

import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { ListTools } from "@/components/ui/ListTools";
import { useStripScroll } from "@/hooks/useStripScroll";
import { matchesWords } from "@/lib/data/list-search";
import { entryKey, type QueueEntry } from "@/lib/founder/emails";
import { needsTools } from "@/lib/list-page";

const SHOWN = 4;

function dayOf(iso: string): string {
  const date = new Date(iso);
  if (date.toDateString() === new Date().toDateString()) return "Today";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function detail(entry: QueueEntry): string {
  if (entry.sequence > 0) return `Follow-up ${entry.sequence}`;
  return entry.createdAt ? dayOf(entry.createdAt) : "Not written yet";
}

/** The companies whose emails wait, as cards. One line that slides sideways on a phone. */
export function EmailQueue({
  entries,
  currentKey,
  onPick,
}: {
  entries: QueueEntry[];
  currentKey: string;
  onPick: (entry: QueueEntry) => void;
}) {
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState("");
  const strip = useStripScroll<HTMLDivElement>(currentKey);
  if (entries.length === 0) return null;
  // The chosen one is always on show, so the row never hides who is open.
  const found = entries.filter((entry) => matchesWords(query, [entry.company]));
  const shown =
    all || query
      ? found
      : entries.filter((entry, index) => index < SHOWN || entryKey(entry) === currentKey);
  const rest = found.length - shown.length;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      {needsTools(entries.length) ? (
        <ListTools
          find={{ label: "Search waiting emails", value: query, onChange: setQuery }}
          onClear={query ? () => setQuery("") : undefined}
        />
      ) : null}
      {query && !found.length ? (
        <p role="status" className="text-sm text-ink-muted">
          No waiting email is for that company.
        </p>
      ) : null}
      <div
        ref={strip}
        className="flex gap-2.5 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:scrollbar-none sm:flex-wrap"
      >
        {shown.map((entry) => {
          const key = entryKey(entry);
          const on = key === currentKey;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              data-on={on}
              onClick={() => onPick(entry)}
              className={`flex min-h-14 shrink-0 items-center gap-2.5 rounded-md border-2 border-solid py-2 pl-3 pr-4 text-left transition-colors duration-fast ${
                on
                  ? "border-accent bg-accent-subtle"
                  : "border-line bg-surface hover:bg-surface-raised"
              }`}
            >
              <Avatar name={entry.company} />
              <span>
                <span className="block text-sm font-sans-semibold text-ink">{entry.company}</span>
                <span className="block text-xs text-ink-muted">{detail(entry)}</span>
              </span>
            </button>
          );
        })}
        {rest > 0 ? (
          <button
            type="button"
            className="min-h-14 shrink-0 rounded-md border border-dashed border-line bg-surface px-4 text-sm text-ink-muted"
            onClick={() => setAll(true)}
          >
            {rest} more
          </button>
        ) : null}
      </div>
    </div>
  );
}
