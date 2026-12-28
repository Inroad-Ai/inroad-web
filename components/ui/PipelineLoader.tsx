import type { ReactNode } from "react";

import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";

export type LoaderStepState = "pending" | "running" | "done" | "failed";

/** One step of work shown to the person in their own words, not technical terms. */
export interface LoaderStep {
  /** Stable id for React keys. Falls back to the label when omitted. */
  key?: string;
  /** Short sentence in product voice: "Looking for people who care about this". */
  label: string;
  /** Optional one-line clarifier shown under the label when the step is running. */
  detail?: string;
  state: LoaderStepState;
}

export interface PipelineLoaderProps {
  /** The steps to show, in order. */
  steps: LoaderStep[];
  /** Short line above the steps that names what the whole pipeline is doing right now. */
  heading?: string;
  /** Shown under the heading when no step is running yet, to set expectations. */
  tagline?: string;
  /** "list" fills a section, "inline" is a one-line status under a card header. */
  variant?: "list" | "inline";
  /** How many shimmer placeholder rows to render while nothing is on screen yet. */
  skeletonRows?: number;
  /** A final line beneath the steps for anything extra the caller wants to say. */
  children?: ReactNode;
}

/** Live progress for any pipeline (research, people search, outreach send) in one place.
 * Replaces a flat "Working on it" with meaningful steps the person actually reads. */
export function PipelineLoader({
  steps,
  heading,
  tagline,
  variant = "list",
  skeletonRows = 3,
  children,
}: PipelineLoaderProps) {
  const noSteps = steps.length === 0;
  const running = steps.find((step) => step.state === "running") ?? null;

  if (variant === "inline") {
    const label = running?.label ?? heading ?? "Working";
    return (
      <p
        className="flex items-center gap-2 text-sm text-ink-muted"
        role="status"
        aria-live="polite"
      >
        <Spinner label={label} />
        <span>
          <span className="text-ink">{label}</span>
          {running?.detail ? <span className="ml-1 text-ink-muted">· {running.detail}</span> : null}
        </span>
      </p>
    );
  }

  return (
    <section
      className="rounded-card border border-line bg-surface p-4 sm:p-5"
      role="status"
      aria-live="polite"
    >
      {heading ? <p className="font-sans-semibold text-ink">{heading}</p> : null}
      {tagline ? <p className="mt-1 text-sm text-ink-muted">{tagline}</p> : null}
      <ol className={`${heading || tagline ? "mt-3" : ""} space-y-2`}>
        {noSteps
          ? Array.from({ length: skeletonRows }).map((_, i) => (
              <li key={`skeleton-${i}`} className="flex items-center gap-3">
                <Skeleton className="h-4 w-4 !rounded-full" />
                <Skeleton className="h-3 w-full max-w-xs !rounded-md" />
              </li>
            ))
          : steps.map((step) => <StepRow key={step.key ?? step.label} step={step} />)}
      </ol>
      {children ? <div className="mt-3 text-sm text-ink-muted">{children}</div> : null}
    </section>
  );
}

function StepRow({ step }: { step: LoaderStep }) {
  return (
    <li className="flex items-start gap-3 text-sm">
      <StepMark state={step.state} />
      <span className="flex min-w-0 flex-col">
        <span className={step.state === "pending" ? "text-ink-muted" : "text-ink"}>
          {step.label}
        </span>
        {step.detail && step.state === "running" ? (
          <span className="text-ink-muted">{step.detail}</span>
        ) : null}
        {step.state === "failed" ? (
          <span className="text-danger">Could not finish this step.</span>
        ) : null}
      </span>
    </li>
  );
}

function StepMark({ state }: { state: LoaderStepState }) {
  if (state === "running") {
    return (
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
        <Spinner />
      </span>
    );
  }
  if (state === "done") {
    return (
      <span
        aria-label="done"
        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] leading-none text-on-ink"
      >
        {"\u2713"}
      </span>
    );
  }
  if (state === "failed") {
    return (
      <span
        aria-label="failed"
        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-danger text-[10px] leading-none text-danger"
      >
        {"\u00d7"}
      </span>
    );
  }
  return (
    <span
      aria-label="pending"
      className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-line"
    />
  );
}
