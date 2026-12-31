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

export interface LoaderProgress {
  working: boolean;
  /** The step in hand. A search reports its own smaller steps after the one they are part
   * of, so the last one running says the most. */
  current: LoaderStep | null;
  state: LoaderStepState;
  /** "Step 2 of 4" when the steps to come are known, else how many are done. */
  text: string;
}

/** How far a job is. `working` overrides the steps: a job can be between two of them. */
export function loaderProgress(steps: readonly LoaderStep[], working?: boolean): LoaderProgress {
  const current = steps.findLast((s) => s.state === "running") ?? null;
  const waiting = steps.some((s) => s.state === "pending");
  const failed = steps.some((s) => s.state === "failed");
  const going = working ?? (steps.length === 0 || current !== null || (waiting && !failed));
  const done = steps.filter((s) => s.state === "done").length;
  const text = !going
    ? ""
    : waiting
      ? `Step ${Math.min(done + 1, steps.length)} of ${steps.length}`
      : done
        ? `${done} ${done === 1 ? "step" : "steps"} done`
        : "";
  return {
    working: going,
    current: going ? current : null,
    state: going ? "running" : failed ? "failed" : "done",
    text,
  };
}

/** Seconds as a clock: 65 is "1:05". */
export function clockText(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Short reassuring one-liner based on how far the plan has run. */
export function pipelineTagline(steps: readonly LoaderStep[]): string {
  if (steps.length === 0) return "Just getting started.";
  const done = steps.filter((s) => s.state === "done").length;
  if (steps.some((s) => s.state === "running")) return "You see each step as it happens.";
  if (done === steps.length) return "Every step is done.";
  return "Waiting on the next step.";
}
