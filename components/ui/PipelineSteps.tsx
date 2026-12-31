"use client";

import { useId, useState } from "react";

import { Ic } from "./kit";
import { StepMark, type LoaderStepState } from "./StepMark";

/** One step of work shown to the person in their own words, not technical terms. */
export interface LoaderStep {
  /** Stable id for React keys. Falls back to the label when omitted. */
  key?: string;
  /** Short sentence in product voice: "Looking for people who care about this". */
  label: string;
  /** What the step is doing, or what it found once it ended. */
  detail?: string;
  state: LoaderStepState;
}

/** The steps of a job, each with what it found. A finished step can be folded away. */
export function PipelineSteps({ steps }: { steps: LoaderStep[] }) {
  return (
    <ol className="grid gap-1" aria-label="Steps">
      {steps.map((step) => (
        <StepRow key={step.key ?? step.label} step={step} />
      ))}
    </ol>
  );
}

function StepRow({ step }: { step: LoaderStep }) {
  const [open, setOpen] = useState(true);
  const detailId = useId();
  const canFold = step.state === "done" && Boolean(step.detail);
  const label = (
    <span
      className={
        step.state === "running"
          ? "font-sans-semibold text-ink"
          : step.state === "pending"
            ? "text-ink-muted"
            : "text-ink"
      }
    >
      {step.label}
    </span>
  );
  return (
    <li className="flex animate-fade-up items-start gap-3 py-1 text-sm">
      <StepMark key={step.state} state={step.state} />
      <div className="min-w-0 flex-1">
        {canFold ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            onClick={() => setOpen(!open)}
            className="flex w-full items-start justify-between gap-3 rounded-sm text-left hover:underline hover:underline-offset-4 max-sm:min-h-8"
          >
            {label}
            <span
              className={`mt-0.5 shrink-0 text-ink-muted transition-transform duration-fast ${open ? "rotate-180" : ""}`}
            >
              <Ic n="chevd" size="xs" />
            </span>
          </button>
        ) : (
          label
        )}
        {step.detail ? (
          <p id={detailId} hidden={canFold && !open} className="break-words text-ink-muted">
            {step.detail}
          </p>
        ) : null}
        {step.state === "failed" ? (
          <p className="text-danger">Could not finish this step.</p>
        ) : null}
      </div>
    </li>
  );
}
