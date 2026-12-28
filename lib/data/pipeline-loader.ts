import type { LoaderStep, LoaderStepState } from "@/components/ui/PipelineLoader";

/** The plan-step shape the backend returns on every pipeline (research, match, discovery). */
export interface PlanStep {
  label?: unknown;
  detail?: unknown;
  state?: unknown;
}

const STATE_MAP: Record<string, LoaderStepState> = {
  pending: "pending",
  waiting: "pending",
  queued: "pending",
  running: "running",
  working: "running",
  active: "running",
  done: "done",
  completed: "done",
  finished: "done",
  success: "done",
  failed: "failed",
  error: "failed",
};

/** Turn a backend plan-step string into one of the loader's states. Unknown values
 * are treated as pending so a stray value never hides the row. */
export function loaderState(raw: unknown): LoaderStepState {
  if (typeof raw !== "string") return "pending";
  return STATE_MAP[raw.toLowerCase().trim()] ?? "pending";
}

/** Dress a backend step so it reads in the product's own voice, not server terms. */
export function toLoaderStep(step: PlanStep, index: number): LoaderStep {
  const label = typeof step.label === "string" && step.label ? step.label : `Step ${index + 1}`;
  const detail = typeof step.detail === "string" && step.detail ? step.detail : undefined;
  return { key: `${index}-${label}`, label, detail, state: loaderState(step.state) };
}

/** Lift a whole plan at once. */
export function toLoaderSteps(steps: readonly PlanStep[] | null | undefined): LoaderStep[] {
  return (steps ?? []).map((step, i) => toLoaderStep(step, i));
}

/** Short reassuring one-liner based on how far the plan has run. */
export function pipelineTagline(steps: readonly LoaderStep[]): string {
  if (steps.length === 0) return "Just getting started.";
  const done = steps.filter((s) => s.state === "done").length;
  const running = steps.find((s) => s.state === "running");
  if (running)
    return `Step ${done + 1} of ${steps.length}. We are telling you each step as it happens.`;
  if (done === steps.length) return "Every step is done.";
  return "Waiting on the next step.";
}
