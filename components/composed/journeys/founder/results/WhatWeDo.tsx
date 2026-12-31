"use client";

import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import type { SearchStep } from "@/lib/founder/progress";

function Steps({ steps }: { steps: SearchStep[] }) {
  return (
    <ol className="mt-3 grid gap-3" aria-label="What the search is doing">
      {steps.map((step) => (
        <li key={step.stage} className="flex animate-fade-in gap-3 text-sm">
          <span className={step.state === "running" ? "mt-0.5" : "mt-0.5 text-success"}>
            {step.state === "running" ? <Spinner /> : <Ic n="check" size="s" />}
          </span>
          <div className="min-w-0">
            <p
              className={
                step.state === "running" ? "font-sans-semibold text-ink" : "text-ink-muted"
              }
            >
              {step.label}
            </p>
            {step.detail ? <p className="text-ink">{step.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The steps of a search. Once it has ended they fold into one line. */
export function WhatWeDo({ steps, running }: { steps: SearchStep[]; running: boolean }) {
  const card = "rounded-card border border-line bg-surface p-5 shadow-sm";
  if (!running && steps.length) {
    return (
      <details className={card}>
        <summary className="cursor-pointer rounded-sm text-sm touch:py-3">
          <span className="font-sans-semibold text-ink">
            {`All ${steps.length} ${steps.length === 1 ? "step" : "steps"} done`}
          </span>
          <span className="block text-ink-muted">See what we did and learnt</span>
        </summary>
        <Steps steps={steps} />
      </details>
    );
  }
  return (
    <section className={card}>
      <h2 className="text-base font-sans-semibold text-ink">What we are doing</h2>
      {steps.length ? (
        <Steps steps={steps} />
      ) : (
        <p className="mt-3 flex items-center gap-3 text-sm text-ink">
          <Spinner />
          Starting the search
        </p>
      )}
    </section>
  );
}
