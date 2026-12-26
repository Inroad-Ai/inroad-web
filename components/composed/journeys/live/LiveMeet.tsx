"use client";

import { PeopleList } from "@/components/composed/journeys/people/MeetPeople";
import { SearchStatus } from "@/components/composed/journeys/people/MeetTop";
import { PreviewList } from "@/components/composed/journeys/people/PreviewList";
import { useMeetFrame } from "@/components/composed/journeys/people/useMeetFrame";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Goal } from "@/lib/workspace/types";

import { NothingRunning } from "./NothingRunning";

export function LiveMeet({ goal }: { goal: Goal }) {
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-48" />;
  const found = frame.arriving.length > 0 || frame.preview.length > 0;
  return (
    <div className="grid gap-4">
      <SearchStatus goal={goal} frame={frame} />
      {found ? (
        <Panel title="Found so far">
          <div className="grid gap-3">
            {frame.arriving.length ? <PeopleList people={frame.arriving} goalId={goal.id} /> : null}
            {frame.preview.length ? <PreviewList people={frame.preview} /> : null}
          </div>
        </Panel>
      ) : null}
      {!frame.running && !found ? <NothingRunning /> : null}
    </div>
  );
}
