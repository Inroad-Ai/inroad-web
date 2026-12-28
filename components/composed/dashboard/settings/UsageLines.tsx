"use client";

import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchUsage } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";
import { usageLines } from "@/lib/usage";
import { useGoals } from "@/lib/workspace/goals";

export function UsageLines() {
  const usage = useLive(fetchUsage, "usage");
  const { goals } = useGoals();
  if (usage.status === "loading") return <Skeleton className="h-24 rounded-nest" />;
  if (usage.status === "error") {
    return <Notice tone="neutral">We could not read your usage just now.</Notice>;
  }
  const journeys = goals.filter((goal) => !goal.done).map((goal) => goal.journey);
  return (
    <dl className="grid gap-3 text-sm">
      {usageLines(usage.data, journeys).map((line) => (
        <div key={line.key} className="flex flex-wrap items-baseline justify-between gap-x-4">
          <dt className="text-ink">{line.label}</dt>
          <dd className="tabular-nums text-ink">
            {line.value}
            {line.resets ? <span className="ml-2 text-ink-muted">{line.resets}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
