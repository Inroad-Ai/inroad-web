"use client";

import { useId, useState, type ReactNode } from "react";

import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import { clockText, loaderProgress } from "@/lib/data/pipeline-loader";

import { Button } from "./Button";
import { PipelineSteps, type LoaderStep } from "./PipelineSteps";
import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";
import { StepMark, type LoaderStepState } from "./StepMark";

export type { LoaderStep, LoaderStepState };

const FRAME = {
  list: "rounded-card border border-line bg-surface p-4 shadow-sm sm:p-5",
  strip: "rounded-card border border-accent-line bg-accent-subtle px-4 py-3",
  band: "rounded-card border border-accent-line bg-accent-subtle p-4",
} as const;

const SEGMENT: Record<LoaderStepState, string> = {
  done: "bg-accent",
  running: "bg-accent animate-shimmer",
  failed: "bg-danger",
  pending: "bg-ink/10",
};

export interface PipelineLoaderProps {
  /** The steps to show, in order. */
  steps?: LoaderStep[];
  /** Names what the whole job is doing right now. */
  heading?: string;
  /** Sets expectations: how long it takes, where results show. */
  tagline?: ReactNode;
  /** "list" fills a section with its steps open, "strip" is a band above results with its
   * steps folded, "band" is the same above the results of a whole pipeline, where its steps are
   * also listed beside them, "inline" is one line of text. */
  variant?: "list" | "strip" | "band" | "inline";
  /** How many shimmer placeholder rows to render while nothing is on screen yet. */
  skeletonRows?: number;
  /** The job is not finished, even between two steps. Read from the steps when omitted. */
  working?: boolean;
  /** When the job began, in milliseconds since the epoch, for a running clock. */
  startedAt?: number | null;
  /** What the person can do about it, such as Stop. */
  action?: ReactNode;
  /** Anything extra beneath the steps. */
  children?: ReactNode;
}

/** Live progress for any job (research, people search, writing) in one place: each step as it
 * is reported, what it found, and how far along it is. Steps fold and open. */
export function PipelineLoader({
  steps = [],
  heading,
  tagline,
  variant = "list",
  skeletonRows = 3,
  working,
  startedAt = null,
  action,
  children,
}: PipelineLoaderProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const stepsId = useId();
  const progress = loaderProgress(steps, working);
  const { current } = progress;
  const seconds = useElapsedSeconds(progress.working ? startedAt : null);
  const now = current?.label ?? heading ?? "Starting";

  if (variant === "inline") {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-ink-muted">
        <span className="mt-0.5 flex">
          <Spinner />
        </span>
        <span className="min-w-0 break-words">
          <span className="text-ink">{now}</span>
          {current?.detail ? <span> · {current.detail}</span> : null}
          {tagline ? <span className="block">{tagline}</span> : null}
        </span>
      </p>
    );
  }

  // A step that failed stays in sight: what went wrong is written beside it.
  const open = choice ?? (variant === "list" && (progress.working || progress.state === "failed"));
  const facts = [
    progress.text,
    progress.working && startedAt !== null ? clockText(seconds) : "",
  ].filter(Boolean);

  if (variant === "band") {
    const clock = progress.working && startedAt !== null ? clockText(seconds) : null;
    const doing = current && current.label !== heading ? current : null;
    return (
      <section className={`${FRAME.band} text-sm`} aria-label={heading}>
        <p role="status" className="sr-only">
          {progress.working ? now : ""}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-1 basis-64 items-start gap-2.5">
            <StepMark key={progress.state} state={progress.state} />
            <div className="min-w-0">
              <p className="break-words font-sans-semibold text-ink">{heading}</p>
              {doing || clock ? (
                <p className="break-words text-ink">
                  {doing ? (
                    <span key={doing.label} className="animate-fade-in">
                      {[doing.label, doing.detail].filter(Boolean).join(" \u00b7 ")}
                    </span>
                  ) : null}
                  {clock ? (
                    <span aria-hidden className="tabular-nums">
                      {doing ? " \u00b7 " : ""}
                      {clock}
                    </span>
                  ) : null}
                </p>
              ) : null}
              {tagline ? <div className="text-ink-muted">{tagline}</div> : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {steps.length ? (
              <Button
                size="sm"
                variant="quiet"
                aria-expanded={open}
                aria-controls={stepsId}
                onClick={() => setChoice(!open)}
              >
                {open ? "Hide steps" : "Show steps"}
              </Button>
            ) : null}
            {action}
          </div>
        </div>
        <div id={stepsId} hidden={!open} className="mt-3 border-t border-accent-line pt-3">
          <PipelineSteps steps={steps} />
        </div>
      </section>
    );
  }

  return (
    <section className={`${FRAME[variant]} text-sm`} aria-label={heading}>
      {/* Only the step in hand is announced: a clock or a whole list would be read out again
       * at every change. */}
      <p role="status" className="sr-only">
        {progress.working ? now : ""}
      </p>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-1 basis-52 items-start gap-2.5">
          <StepMark key={progress.state} state={progress.state} />
          <div className="min-w-0">
            {heading ? <p className="break-words font-sans-semibold text-ink">{heading}</p> : null}
            {!open && current && current.label !== heading ? (
              <p key={current.label} className="animate-fade-in break-words text-ink">
                {current.label}
                {current.detail ? (
                  <span className="text-ink-muted"> · {current.detail}</span>
                ) : null}
              </p>
            ) : null}
            {tagline ? <div className="mt-0.5 text-ink-muted">{tagline}</div> : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      {steps.length > 1 ? (
        <div aria-hidden className="mt-3 flex gap-1">
          {steps.map((step) => (
            <span
              key={step.key ?? step.label}
              className={`h-1 flex-1 rounded-full transition-colors duration-slow ${SEGMENT[step.state]}`}
            />
          ))}
        </div>
      ) : null}

      {steps.length ? (
        <>
          <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-ink-muted">
            <span aria-hidden className="tabular-nums">
              {facts.join(" · ")}
            </span>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={stepsId}
              onClick={() => setChoice(!open)}
              className="inline-flex min-h-6 items-center rounded-sm underline underline-offset-4 hover:text-ink max-sm:min-h-11"
            >
              {open ? "Hide steps" : progress.working ? "Show steps" : "See what we did"}
            </button>
          </div>
          <div id={stepsId} hidden={!open} className="mt-1">
            <PipelineSteps steps={steps} />
          </div>
        </>
      ) : variant === "list" && progress.working ? (
        <div aria-hidden className="mt-4 grid gap-3">
          {Array.from({ length: skeletonRows }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-4 w-4 !rounded-full" />
              <Skeleton className="h-3 w-full max-w-xs !rounded-md" />
            </div>
          ))}
        </div>
      ) : null}
      {children ? <div className="mt-3 text-ink-muted">{children}</div> : null}
    </section>
  );
}
