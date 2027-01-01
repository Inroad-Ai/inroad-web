"use client";

import Link from "next/link";
import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePagination } from "@/hooks/usePagination";
import { forgetSearch, type ExploreSearch } from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { ROWS_PAGE } from "@/lib/list-page";

const ago = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/** The industries this person searched for, newest first, like a chat history. */
export function SearchHistory({
  searches,
  onReopen,
}: {
  searches: Reloadable<ExploreSearch[]>;
  onReopen: (search: ExploreSearch) => void;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const pages = usePagination(searches.status === "ready" ? searches.data : [], ROWS_PAGE);
  return (
    <Panel title="Your searches">
      {searches.status === "loading" ? (
        <Skeleton className="h-32 rounded-md" />
      ) : searches.status === "error" ? (
        <ErrorBlock what="your searches" message={searches.message} onRetry={searches.reload} />
      ) : searches.data.length === 0 ? (
        <p className="text-sm text-ink-muted">
          Industries you search for are kept here, so you can come back to them.
        </p>
      ) : (
        <>
          <ul>
            {pages.pageItems.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-2 border-t border-line py-2 text-sm first:border-t-0"
              >
                <span
                  aria-hidden
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    s.ready ? "bg-success" : "animate-ring-pulse bg-signal-amber"
                  }`}
                />
                {s.ready ? (
                  <Link
                    href={`/explore/${s.slug}`}
                    className="min-w-0 flex-1 hover:underline hover:underline-offset-4"
                  >
                    <span className="block truncate text-ink">{s.name}</span>
                    <span className="block text-xs text-ink-muted">{ago(s.searched_at)}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReopen(s)}
                    className="min-w-0 flex-1 text-left hover:underline hover:underline-offset-4"
                  >
                    <span className="block truncate text-ink">{s.name}</span>
                    <span className="block text-xs text-ink-muted">
                      Preparing · {ago(s.searched_at)}
                    </span>
                  </button>
                )}
                <IconButton
                  label={`Remove ${s.name} from your searches`}
                  onClick={async () => {
                    setFailed(null);
                    try {
                      await forgetSearch(s.id);
                    } catch (caught) {
                      setFailed(caught instanceof Error ? caught.message : "Could not remove it.");
                    }
                  }}
                >
                  <Ic n="x" size="s" />
                </IconButton>
              </li>
            ))}
          </ul>
          <Pagination {...pages} onChange={pages.setPage} />
        </>
      )}
      {failed ? <Notice className="mt-2">{failed}</Notice> : null}
    </Panel>
  );
}
