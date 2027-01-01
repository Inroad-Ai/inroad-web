import { sectionId } from "@/components/composed/live-search/ResultSection";
import type { LoaderStepState } from "@/components/ui/StepMark";
import { StepRail } from "@/components/ui/StepRail";
import type { BuildStep, BuildStepId } from "@/lib/founder/build-steps";

const ICON: Record<BuildStepId, string> = {
  product: "globe",
  campaigns: "flag",
  competitors: "target",
  companies: "building",
  people: "users",
  emails: "mail",
  investors: "dollar",
};

const MARK: Record<BuildStep["state"], LoaderStepState> = {
  waiting: "pending",
  working: "running",
  done: "done",
};

/** Every step from a website to people to write to. A step opens its part of the results. */
export function BuildRail({ steps }: { steps: BuildStep[] }) {
  return (
    <StepRail
      label="What we are finding"
      idOf={sectionId}
      steps={steps.map((step) => ({ ...step, icon: ICON[step.id], state: MARK[step.state] }))}
    />
  );
}
