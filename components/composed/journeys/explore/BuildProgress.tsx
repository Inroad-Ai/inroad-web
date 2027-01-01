"use client";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import type { IndustryProgress } from "@/lib/data/explore";
import { buildSteps } from "@/lib/explore/build-steps";

/** An industry while it is being built: where it is, and how long is left. */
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
      heading={`Preparing ${name}`}
      tagline={`About ${minutesLeft} min left. It opens here on its own when it is ready; you can keep using IntroLee.`}
      steps={steps}
      working
    />
  );
}
