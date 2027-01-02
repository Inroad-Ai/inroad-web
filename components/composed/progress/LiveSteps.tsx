import type { ReactNode } from "react";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";

export interface LiveStep {
  label: string;
  state: "running" | "done" | "failed";
  detail: string | null;
}

/** What a background job is doing, step by step, as it reports each one. */
export function LiveSteps({
  title,
  intro,
  steps,
  working,
  startedAt,
  action,
  variant,
}: {
  title: string;
  intro?: string;
  steps: LiveStep[];
  /** The job is not finished, even between two steps. */
  working?: boolean;
  /** Milliseconds since the epoch, for a running clock. */
  startedAt?: number | null;
  action?: ReactNode;
  /** "strip" and "band" sit above results, with the steps folded. */
  variant?: "list" | "strip" | "band";
}) {
  return (
    <PipelineLoader
      heading={title}
      tagline={intro}
      steps={toLoaderSteps(steps)}
      working={working}
      startedAt={startedAt}
      action={action}
      variant={variant}
    />
  );
}
