"use client";

import { LivePeople } from "@/components/composed/journeys/people/LivePeople";
import { SearchStatus } from "@/components/composed/journeys/people/MeetTop";
import { useMeetFrame } from "@/components/composed/journeys/people/useMeetFrame";
import { useSearchControls } from "@/components/composed/journeys/people/useSearchControls";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import type { WorkItem } from "@/lib/api-client/client";
import { lastRunText } from "@/lib/work/history";
import type { Goal } from "@/lib/workspace/types";

import { NothingRunning } from "./NothingRunning";

export function LiveMeet({
  goal,
  idle,
  finished,
}: {
  goal: Goal;
  idle: boolean;
  finished: WorkItem[];
}) {
  const frame = useMeetFrame(goal);
  const controls = useSearchControls(goal, frame);
  if (frame.loading) return <ListSkeleton label="Loading your search" rows={3} />;
  return (
    <div className="grid grid-cols-1 min-w-0 gap-4 empty:hidden">
      {controls.below}
      <SearchStatus goal={goal} frame={frame} />
      {frame.running || frame.starting ? (
        <LivePeople goalId={goal.id} run={frame.run} stoppable={false} />
      ) : idle && frame.view !== "none" ? (
        <NothingRunning action={controls.buttons}>{lastRunText(finished)}</NothingRunning>
      ) : null}
    </div>
  );
}
