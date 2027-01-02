import type { RailStep } from "@/components/ui/StepRail";

import type { BuildStep, BuildStepId } from "./build-steps";

const ICON: Record<BuildStepId, string> = {
  product: "globe",
  campaigns: "flag",
  competitors: "target",
  companies: "building",
  people: "users",
  emails: "mail",
  investors: "dollar",
};

const MARK: Record<BuildStep["state"], RailStep["state"]> = {
  waiting: "pending",
  working: "running",
  done: "done",
  failed: "failed",
};

/** The steps as the list beside the results shows them, with the product apart from the rest:
 * the founder told us about it, we did not find it. */
export function buildRail(steps: BuildStep[]): { steps: RailStep[]; told?: RailStep } {
  const rows = steps.map((step) => ({ ...step, icon: ICON[step.id], state: MARK[step.state] }));
  return {
    steps: rows.filter((row) => row.id !== "product"),
    told: rows.find((row) => row.id === "product"),
  };
}
