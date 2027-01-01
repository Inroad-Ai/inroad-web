"use client";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import type { IndustryProgress } from "@/lib/data/explore";
import { buildSteps } from "@/lib/explore/build-steps";

/** The research on one industry, above its results: the step in hand, and how long is left. */
export function BuildProgress({
  name,
  progress,
}: {
  name: string;
  progress?: IndustryProgress | null;
}) {
  const { steps, minutesLeft } = buildSteps(progress);
  return (
    <PipelineLoader
      variant="strip"
      heading={`Researching ${name}`}
      tagline={`About ${minutesLeft} min left. You can leave this page and come back.`}
      steps={steps}
      working
    />
  );
}
