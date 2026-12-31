import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";
import type { SearchStep } from "@/lib/founder/progress";

/** The steps of a search. Once it has ended they fold into one line. */
export function WhatWeDo({
  steps,
  running,
  startedAt,
}: {
  steps: SearchStep[];
  running: boolean;
  /** Milliseconds since the epoch, for a running clock. */
  startedAt?: number;
}) {
  if (!running && !steps.length) return null;
  return (
    <PipelineLoader
      heading={
        running
          ? "What we are doing"
          : `All ${steps.length} ${steps.length === 1 ? "step" : "steps"} done`
      }
      steps={toLoaderSteps(steps)}
      working={running}
      startedAt={startedAt}
    />
  );
}
