"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { useGoals } from "@/lib/workspace/goals";
import type { JourneyKey } from "@/lib/workspace/types";

/** Renders by the active goal's journey, after mount so server and client agree. */
export function ByJourney({
  views,
  redirect,
}: {
  views: Partial<Record<JourneyKey, ReactNode>>;
  redirect?: Partial<Record<JourneyKey, string>>;
}) {
  const router = useRouter();
  const { journey, goalsLoaded, goalsFailed } = useGoals();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const to = redirect?.[journey];
  useEffect(() => {
    if (mounted && goalsLoaded && to) router.replace(to);
  }, [mounted, goalsLoaded, to, router]);
  if (!mounted || (!goalsLoaded && !goalsFailed)) {
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  }
  if (to) return null;
  return <>{views[journey] ?? views.job_seeker}</>;
}
