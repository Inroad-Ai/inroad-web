"use client";

import { Ic } from "./kit";
import { StepMark, type LoaderStepState } from "./StepMark";

export interface RailStep {
  id: string;
  label: string;
  /** An icon name from icon-paths. */
  icon: string;
  state: LoaderStepState;
  /** How many were found; null when nothing is counted. */
  count: number | null;
}

/** The numbered steps of a pipeline, each with a tick or a count as it happens. It stays put
 * while the page scrolls: down the left where there is room, else one line that slides. A step
 * scrolls to the part of the page with the id `idOf` gives. */
export function StepRail({
  label,
  steps,
  idOf,
}: {
  label: string;
  steps: RailStep[];
  idOf: (id: string) => string;
}) {
  return (
    <nav
      aria-label={label}
      className="sticky top-sticky z-10 -mt-4 min-w-0 self-start bg-surface py-3 split:max-h-[calc(100dvh-var(--sticky-top))] split:overflow-y-auto split:pt-4"
    >
      <ol className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 split:mx-0 split:grid split:grid-cols-1 split:gap-1 split:overflow-visible split:px-0">
        {steps.map((step, index) => {
          const waiting = step.state === "pending";
          return (
            <li key={step.id} className="shrink-0">
              <a
                href={`#${idOf(step.id)}`}
                aria-disabled={waiting || undefined}
                onClick={(event) => {
                  event.preventDefault();
                  document
                    .getElementById(idOf(step.id))
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={`flex items-center gap-2.5 rounded-sm border border-line px-3 py-2 text-sm touch:min-h-11 split:gap-1.5 split:border-transparent split:px-2 ${
                  waiting
                    ? "text-ink-muted"
                    : step.state === "running"
                      ? "bg-accent-subtle font-sans-semibold text-accent-hover"
                      : "text-ink hover:bg-surface-raised"
                }`}
              >
                <span className="w-4 shrink-0 text-center text-xs font-sans-semibold tabular-nums text-ink-muted">
                  {index + 1}
                </span>
                <Ic n={step.icon} size="s" />
                <span className="min-w-0 flex-1 truncate">{step.label}</span>
                {step.count !== null ? (
                  <span
                    key={step.count}
                    className="min-w-6 animate-pop-in rounded-chip bg-surface-raised px-1.5 text-center text-xs font-sans-semibold tabular-nums text-ink"
                  >
                    {step.count}
                  </span>
                ) : null}
                <StepMark state={step.state} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
