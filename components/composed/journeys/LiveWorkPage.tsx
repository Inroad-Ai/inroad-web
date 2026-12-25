"use client";

import { Screen } from "@/components/composed/screen/Screen";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGoals } from "@/lib/workspace/goals";

import { LiveFounder } from "./live/LiveFounder";
import { LiveJob } from "./live/LiveJob";
import { LiveMeet } from "./live/LiveMeet";
import { NothingRunning } from "./live/NothingRunning";

function Body() {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-48" />;
  if (active?.journey === "job_seeker") return <LiveJob />;
  if (active?.journey === "founder") return <LiveFounder goalId={active.id} />;
  if (active?.journey === "meet_people") return <LiveMeet goal={active} />;
  return <NothingRunning />;
}

export function LiveWorkPage() {
  return (
    <Screen>
      <PageHeader title="Live work" icon="clock" />
      <Body />
    </Screen>
  );
}
