"use client";

import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";

export interface LiveStep {
  label: string;
  state: "running" | "done" | "failed";
  detail: string | null;
}

/** What a background job is doing, step by step, as it reports each one: the
 * same look as the customer search's live steps. */
export function LiveSteps({
  title,
  intro,
  steps,
  working: stillGoing = false,
}: {
  title: string;
  intro?: string;
  steps: LiveStep[];
  /** The job is not finished, even between two steps. */
  working?: boolean;
}) {
  const working = stillGoing || steps.length === 0 || steps.some((s) => s.state === "running");
  return (
    <div className="rounded-md border border-line p-5">
      <div className="flex items-center gap-2">
        {working ? <Spinner /> : <Ic n="check" size="s" />}
        <p role="status" className="font-sans-semibold text-ink">
          {title}
        </p>
      </div>
      {intro ? <p className="mt-1 text-sm text-ink-muted">{intro}</p> : null}
      {steps.length ? (
        <ol className="mt-4 grid gap-3" aria-label="What is happening">
          {steps.map((step, i) => (
            <li key={`${i}-${step.label}`} className="flex animate-fade-in gap-3 text-sm">
              <span className="mt-0.5">
                {step.state === "running" ? (
                  <Spinner />
                ) : step.state === "failed" ? (
                  <Ic n="x" size="s" />
                ) : (
                  <Ic n="check" size="s" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-ink">
                  {step.label}
                  {step.state === "running" ? (
                    <span className="text-ink-muted"> · working…</span>
                  ) : null}
                </p>
                {step.detail ? <p className="text-ink-muted">{step.detail}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-ink-muted">Starting…</p>
      )}
    </div>
  );
}
