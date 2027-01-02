import type { ReactNode } from "react";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import type { FounderRun } from "@/lib/api-client/client";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";

/** A running customer search, above what it has found so far. The same on every founder screen. */
export function SearchStrip({
  run,
  heading,
  tagline,
  action,
  variant = "strip",
}: {
  run: Pick<FounderRun, "progress" | "created_at">;
  heading: string;
  tagline: string;
  action?: ReactNode;
  variant?: "strip" | "band";
}) {
  return (
    <PipelineLoader
      variant={variant}
      heading={heading}
      tagline={tagline}
      steps={toLoaderSteps(searchSteps(run.progress as SearchEvent[] | undefined))}
      working
      startedAt={Date.parse(run.created_at)}
      action={action}
    />
  );
}
