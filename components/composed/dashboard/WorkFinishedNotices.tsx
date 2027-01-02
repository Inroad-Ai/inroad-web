"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { WorkItem } from "@/lib/api-client/client";
import { useGoalWork } from "@/lib/data/work";
import { endKey, justFinished, newestEnd, withFinished, type Before } from "@/lib/work/finished";
import { openWork } from "@/lib/work/history";
import { stoppedHere } from "@/lib/work/stopped";
import { workResult, workTitle } from "@/lib/work/work";

const SHOWN_MS = 15_000;

/** Says so on any page when a search or research of this pipeline ends. Key it by goal, so
 * another pipeline's finished work is not taken for news. */
export function WorkFinishedNotices({ goalId }: { goalId: string }) {
  const work = useGoalWork(goalId);
  const data = work.status === "ready" ? work.data : null;
  const before = useRef<Before | null>(null);
  const onHome = usePathname() === "/overview";
  const [shown, setShown] = useState<WorkItem[]>([]);

  useEffect(() => {
    if (!data) return;
    // Home has its own line for a job search that ended, and one the person stopped is no news.
    const ended = justFinished(data, before.current).filter(
      (item) => !(onHome && item.kind === "job_search") && !stoppedHere(item.id),
    );
    before.current = {
      seen: new Set([...(before.current?.seen ?? []), ...data.finished.map(endKey)]),
      since: before.current?.since ?? newestEnd(data),
    };
    if (ended.length > 0) setShown((now) => withFinished(now, ended));
  }, [data, onHome]);

  const close = (key: string) => setShown((now) => now.filter((item) => endKey(item) !== key));

  // Always on the page, because a status is only announced when it changes inside one.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-topbar z-30 mt-3 grid gap-2 sm:left-auto sm:w-80"
    >
      {shown.map((item) => (
        <FinishedNotice key={endKey(item)} item={item} onClose={() => close(endKey(item))} />
      ))}
    </div>
  );
}

function FinishedNotice({ item, onClose }: { item: WorkItem; onClose: () => void }) {
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = pointed || focused;
  const closing = useRef(onClose);
  useEffect(() => {
    closing.current = onClose;
  });
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => closing.current(), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [held]);

  const failed = item.status === "failed";
  const open = failed ? { href: "/live", label: "See what happened" } : openWork(item);
  return (
    <div
      className="pointer-events-auto flex animate-pop-in items-start gap-3 rounded-md border border-line-strong bg-surface p-3 text-sm text-ink shadow-pop"
      onMouseEnter={() => setPointed(true)}
      onMouseLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span className={`mt-0.5 ${failed ? "text-error" : "text-success"}`}>
        <Ic n={failed ? "info" : "check"} size="s" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words font-sans-semibold">{workTitle(item)}</p>
        <p className="break-words text-ink-muted">{workResult(item)}</p>
        {open ? (
          <Button href={open.href} size="xs" variant="quiet" className="mt-2" onClick={onClose}>
            {open.label}
          </Button>
        ) : null}
      </div>
      <Button size="xs" variant="ghost" onClick={onClose}>
        Close
      </Button>
    </div>
  );
}
