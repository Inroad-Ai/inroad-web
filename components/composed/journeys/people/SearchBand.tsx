import type { ReactNode } from "react";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { progressSteps } from "@/lib/data/meet-people-view";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";

import { StopSearch } from "./StopSearch";

/** A running search, above what it has found so far. The same on every Meet people page.
 * `run` is null while the first search is being started. */
export function SearchBand({
  goalId,
  run,
  tagline = "Still looking. You can leave this page and come back.",
  variant = "strip",
}: {
  goalId: string;
  run: MeetPeopleRun | null;
  tagline?: ReactNode;
  variant?: "strip" | "band";
}) {
  const who = run?.intent?.who;
  return (
    <PipelineLoader
      variant={variant}
      heading={
        !run
          ? "Starting your search"
          : run.stop
            ? "Stopping the search"
            : who
              ? `${variant === "band" ? "Finding" : "Searching for"} ${who}`
              : "Finding people"
      }
      tagline={tagline}
      steps={toLoaderSteps(progressSteps(run))}
      working
      startedAt={run?.started_at ? Date.parse(run.started_at) : null}
      action={run && !run.stop ? <StopSearch goalId={goalId} run={run} /> : null}
    />
  );
}
