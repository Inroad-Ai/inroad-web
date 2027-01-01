import type { ReactNode } from "react";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import type { GoalResearchView } from "@/hooks/useGoalResearch";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";
import { researchSteps } from "@/lib/journeys/research";

/** A running research, above what it has found so far. The same on every screen. */
export function ResearchStrip({
  view,
  tagline,
  action,
}: {
  view: GoalResearchView;
  tagline: string;
  action?: ReactNode;
}) {
  return (
    <PipelineLoader
      variant="strip"
      heading={view.picked ? `Looking into: ${view.picked}` : "Researching your goal"}
      tagline={view.failed ? "We lost the connection for a moment. Still trying." : tagline}
      steps={researchSteps(toLoaderSteps(view.research?.plan.steps), view.busy)}
      working
      startedAt={view.startedAt}
      action={action}
    />
  );
}
