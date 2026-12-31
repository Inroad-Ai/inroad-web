"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type { WaitingDraft } from "@/lib/api-client/client";
import { matchesWords } from "@/lib/data/list-search";
import { draftKey } from "@/lib/outreach/batch";

const PAGE_SIZE = 8;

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
  const [query, setQuery] = useState("");
  const row = useRef<HTMLDivElement>(null);
  const found = items.filter((draft) => matchesWords(query, [draft.person_name]));
  const pages = usePagination(found, PAGE_SIZE);
  // On a phone the row scrolls sideways, so "Next message" brings the open one into view.
  useEffect(() => {
    const strip = row.current;
    const card = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !card || strip.scrollWidth <= strip.clientWidth) return;
    const gap = card.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollLeft += gap - (strip.clientWidth - card.offsetWidth) / 2;
  }, [currentKey, pages.page]);

  // "Next message" can open one on another page, so its page comes along.
  const at = found.findIndex((draft) => draftKey(draft) === currentKey);
  const { setPage } = pages;
  useEffect(() => {
    if (at >= 0) setPage(Math.floor(at / PAGE_SIZE) + 1);
  }, [at, setPage]);

  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 min-w-0">
      {items.length > PAGE_SIZE || query ? (
        <div className="mb-3">
          <ListTools find={{ label: "Search who it is for", value: query, onChange: setQuery }} />
        </div>
      ) : null}
      {found.length ? null : <p className="text-sm text-ink-muted">No waiting message matches.</p>}
      <div
        ref={row}
        className="flex flex-wrap gap-2.5 max-sm:-mx-5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-5 scrollbar-none"
      >
        {pages.pageItems.map((draft) => {
          const key = draftKey(draft);
          const on = key === currentKey;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(draft)}
              className={`flex min-h-14 items-center gap-2.5 rounded-md max-sm:max-w-60 max-sm:shrink-0 border-2 border-solid py-2 pl-3 pr-4 transition-colors duration-fast ${
                on
                  ? "border-accent bg-accent-subtle"
                  : "border-line bg-surface hover:bg-surface-raised"
              }`}
            >
              <Avatar name={draft.person_name} />
              <span className="min-w-0">
                <span className="block text-sm font-sans-semibold text-ink max-sm:truncate">
                  {draft.person_name}
                </span>
                <span className="block text-xs text-ink-muted">
                  {draft.sequence_index > 0
                    ? `Follow-up ${draft.sequence_index}`
                    : dayOf(draft.created_at)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </div>
  );
}
