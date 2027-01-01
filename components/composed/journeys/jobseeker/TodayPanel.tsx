"use client";

import Link from "next/link";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { useNeedsYou } from "@/lib/data/needs-you";
import { useToday } from "@/lib/data/today";

export function TodayPanel() {
  const state = useToday();
  const { total } = useNeedsYou();
  // "Nothing needs you" would be wrong beside something that does.
  if (state.status === "ready" && state.data.rows.length === 0 && total > 0) return null;
  return (
    <Panel title="Today">
      <TodayList state={state} />
    </Panel>
  );
}

function TodayList({ state }: { state: ReturnType<typeof useToday> }) {
  if (state.status === "loading") return <Skeleton className="h-24 rounded-md" />;
  if (state.status === "error") {
    return <ErrorBlock what="your list" message={state.message} onRetry={state.reload} />;
  }
  if (state.data.rows.length === 0) {
    return (
      <div className="rounded-md border border-line p-4">
        <p className="font-sans-semibold text-ink">Nothing needs you today</p>
        <p className="mt-1 text-sm text-ink-muted">
          New matches and follow-ups show up here as they come in.{" "}
          <Link href="/companies" className="underline underline-offset-4">
            See your jobs
          </Link>
        </p>
      </div>
    );
  }
  return (
    <ol className="divide-y divide-line rounded-md border border-line">
      {state.data.rows.map((row) => (
        <li key={row.id} className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="break-words font-sans-semibold text-ink">{row.title}</p>
            <p className="mt-1 text-sm text-ink-muted">{row.why}</p>
          </div>
          <Button href={row.href} variant="quiet" size="sm" className="shrink-0">
            {row.cta}
          </Button>
        </li>
      ))}
    </ol>
  );
}
