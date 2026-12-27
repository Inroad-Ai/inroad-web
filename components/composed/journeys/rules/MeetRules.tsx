"use client";

import { GoalBar } from "@/components/composed/journeys/people/MeetTop";
import { useMeetFrame } from "@/components/composed/journeys/people/useMeetFrame";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Goal } from "@/lib/workspace/types";

import { MeetChoosing } from "./MeetChoosing";

export function MeetRules({ goal }: { goal: Goal }) {
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-48" />;
  return (
    <>
      <GoalBar goal={goal} frame={frame} />
      <MeetChoosing goalId={goal.id} />
    </>
  );
}
