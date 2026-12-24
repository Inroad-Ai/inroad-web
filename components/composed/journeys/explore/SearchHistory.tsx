"use client";

import Link from "next/link";
import { useState } from "react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { forgetSearch, type ExploreSearch } from "@/lib/data/explore";
import type { DataState } from "@/lib/data/types";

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
  searches: DataState<ExploreSearch[]>;
  onReopen: (search: ExploreSearch) => void;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <section aria-labelledby="your-searches">
      <Eyebrow as="h2" className="mb-2">
        <span id="your-searches">Your searches</span>
      </Eyebrow>
      {searches.status === "loading" ? (
        <Skeleton className="h-32 rounded-md" />
      ) : searches.status === "error" ? (
        <Notice>{searches.message}</Notice>
      ) : searches.data.length === 0 ? (
        <p className="border-t border-line py-3 text-sm text-ink-muted">
          Industries you search for are kept here, so you can come back to them.
        </p>
      ) : (
        <ul>
          {searches.data.map((s) => (
            <li
              key={s.id}
              className="group flex items-center gap-2 border-t border-line py-2 text-sm"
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
                className="h-6 w-6 opacity-60 group-hover:opacity-100"
                onClick={async () => {
                  setFailed(null);
                  try {
                    await forgetSearch(s.id);
                  } catch (caught) {
                    setFailed(caught instanceof Error ? caught.message : "Could not remove it.");
                  }
                }}
              >
                <CloseIcon className="h-3 w-3" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      {failed ? <Notice className="mt-2">{failed}</Notice> : null}
    </section>
  );
}
