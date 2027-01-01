"use client";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import type { WorkItem } from "@/lib/api-client/client";
import { productName, useProductChoice } from "@/lib/data/founder";
import { useGoalWork } from "@/lib/data/work";
import { useGoals } from "@/lib/workspace/goals";
import { lastRunText } from "@/lib/work/history";
import type { Goal } from "@/lib/workspace/types";

import { LiveFounder } from "./live/LiveFounder";
import { LiveIndustry } from "./live/LiveIndustry";
import { LiveJob } from "./live/LiveJob";
import { LiveMeet } from "./live/LiveMeet";
import { NothingRunning } from "./live/NothingRunning";
import { WorkHistory } from "./live/WorkHistory";
import { RunningList } from "./live/WorkLists";

/** The steps of the pipeline's main search. `idle`: nothing at all is running. */
function Steps({ goal, idle, finished }: { goal: Goal; idle: boolean; finished: WorkItem[] }) {
  if (goal.journey === "job_seeker") return <LiveJob idle={idle} finished={finished} />;
  if (goal.journey === "founder") return <LiveFounder goalId={goal.id} idle={idle} />;
  if (goal.journey === "meet_people") {
    return <LiveMeet goal={goal} idle={idle} finished={finished} />;
  }
  if (goal.journey === "explore") return <LiveIndustry idle={idle} />;
  return idle ? <NothingRunning>{lastRunText(finished)}</NothingRunning> : null;
}

/** Whether the steps below already say all there is. A founder's steps are those of the
 * product on screen, so a search for another product still needs its line. */
function shownBySteps(item: WorkItem, product: string): boolean {
  if (item.kind === "customer_search") return product !== "" && item.about === product;
  return item.kind === "job_search" || item.kind === "people_search";
}

function Work({ goal }: { goal: Goal }) {
  const work = useGoalWork(goal.id);
  const { current } = useProductChoice(goal.journey === "founder" ? goal.id : null);
  const product = current ? productName(current.intent, "") : "";
  if (work.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  const { running, finished } = work.status === "ready" ? work.data : { running: [], finished: [] };
  // An industry being prepared is not counted there, so for Explore it would be all zeros.
  const noHistory = goal.journey === "explore" && finished.length === 0;
  const alone = running.length === 1 && shownBySteps(running[0], product);
  return (
    <div className="grid grid-cols-1 min-w-0 gap-4">
      {work.status === "error" ? (
        <ErrorBlock what="your live work" message={work.message} onRetry={work.reload} />
      ) : null}
      {running.length > 0 && !alone ? <RunningList items={running} /> : null}
      <Steps
        goal={goal}
        idle={work.status === "ready" && running.length === 0}
        finished={finished}
      />
      {noHistory ? null : <WorkHistory goal={goal} latest={finished} />}
    </div>
  );
}

function Body() {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-48 rounded-card" />;
  return active ? <Work key={active.id} goal={active} /> : <NothingRunning />;
}

export function LiveWorkPage() {
  return (
    <Screen>
      <RecordPage
        title="Live work"
        icon="clock"
        info="What is running for you now, and what everything that ran has found."
      >
        <Body />
      </RecordPage>
    </Screen>
  );
}
