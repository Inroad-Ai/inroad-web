"use client";

import { LivePeople } from "@/components/composed/journeys/people/LivePeople";
import { SearchStatus } from "@/components/composed/journeys/people/MeetTop";
import { useMeetFrame } from "@/components/composed/journeys/people/useMeetFrame";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Goal } from "@/lib/workspace/types";

import { NothingRunning } from "./NothingRunning";

export function LiveMeet({ goal, idle }: { goal: Goal; idle: boolean }) {
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-48 rounded-card" />;
  return (
    <div className="grid gap-4">
      <SearchStatus goal={goal} frame={frame} />
      {frame.running ? (
        <LivePeople goalId={goal.id} run={frame.run} stoppable={false} />
      ) : idle ? (
        <NothingRunning />
      ) : null}
    </div>
  );
}
