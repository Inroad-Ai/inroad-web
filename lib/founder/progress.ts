/** One event a customer search reports (sourcing core/progress.py). */
export interface SearchEvent {
  stage: string;
  state: "started" | "done" | string;
  label?: string;
  detail?: string;
}

export interface SearchStep {
  stage: string;
  label: string;
  state: "running" | "done";
  detail: string | null;
}

/** Each stage once, in the order it started: what it found once done. */
export function searchSteps(events: SearchEvent[] | undefined): SearchStep[] {
  const steps: SearchStep[] = [];
  for (const event of events ?? []) {
    const known = steps.find((s) => s.stage === event.stage);
    const step: SearchStep = {
      stage: event.stage,
      label: event.label || known?.label || event.stage,
      state: event.state === "done" ? "done" : "running",
      detail: event.state === "done" ? (event.detail ?? null) : null,
    };
    if (known) steps[steps.indexOf(known)] = step;
    else steps.push(step);
  }
  return steps;
}
