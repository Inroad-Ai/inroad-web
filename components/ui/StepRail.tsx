"use client";

import { useEffect, useRef } from "react";

import { useSectionInView } from "@/hooks/useSectionInView";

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

const CAPTION = "hidden px-2 pb-1.5 text-xs text-ink-muted split:block";
const LIST = "flex shrink-0 gap-1.5 split:grid split:grid-cols-1 split:gap-1";

function Row({
  step,
  number,
  target,
  active,
  onPick,
}: {
  step: RailStep;
  /** Left out for what the person told us, which is not a step. */
  number?: number;
  target: string;
  /** Its part of the page is the one being read. */
  active: boolean;
  onPick: (target: string) => void;
}) {
  const waiting = step.state === "pending";
  const look = active
    ? "border-accent-line bg-accent-subtle font-sans-semibold text-accent-hover"
    : waiting
      ? "border-line text-ink-muted"
      : "border-line text-ink hover:bg-surface-raised";
  return (
    <li className="shrink-0">
      <a
        href={`#${target}`}
        aria-disabled={waiting || undefined}
        aria-current={active ? "location" : undefined}
        onClick={(event) => {
          event.preventDefault();
          const part = document.getElementById(target);
          if (!part) return;
          onPick(target);
          part.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        className={`flex items-center gap-2 rounded-sm border px-3 py-2 text-sm touch:min-h-11 split:min-h-10 split:border-transparent split:px-2 ${look}`}
      >
        <span
          className={`hidden w-4 shrink-0 text-center text-xs font-sans-semibold tabular-nums split:block ${active ? "" : "text-ink-muted"}`}
        >
          {number}
        </span>
        <Ic n={step.icon} size="s" />
        <span className="min-w-0 flex-1 truncate">{step.label}</span>
        {step.count !== null ? (
          <span
            key={step.count}
            className={`min-w-6 animate-pop-in rounded-chip px-1.5 text-center text-xs font-sans-semibold tabular-nums text-ink ${active ? "bg-surface" : "bg-surface-raised"}`}
          >
            {step.count.toLocaleString("en-US")}
          </span>
        ) : null}
        <StepMark state={step.state} empty={step.count === 0} />
      </a>
    </li>
  );
}

/** The numbered steps of a pipeline, each with a tick or a count as it happens, then what the
 * person told us. It stays put while the page scrolls: down the left where there is room, else
 * one line that slides. A step scrolls to the part of the page with the id `idOf` gives, and
 * only the part being read is filled, so the fill always means "you are here". */
export function StepRail({
  label,
  steps,
  told,
  idOf,
}: {
  /** Written above the steps, such as "What we are finding". */
  label: string;
  steps: RailStep[];
  told?: RailStep;
  idOf: (id: string) => string;
}) {
  const slider = useRef<HTMLDivElement>(null);
  const all = told ? [...steps, told] : steps;
  const { active, pick } = useSectionInView(all.map((step) => idOf(step.id)));

  // On a phone the steps slide, so the one being read is brought into the line.
  useEffect(() => {
    const line = slider.current;
    const current = line?.querySelector<HTMLElement>("[aria-current]");
    if (!line || !current || line.scrollWidth <= line.clientWidth) return;
    const left = current.getBoundingClientRect().left - line.getBoundingClientRect().left;
    line.scrollTo({ left: line.scrollLeft + left - 16, behavior: "smooth" });
  }, [active]);

  const row = (step: RailStep, number?: number) => {
    const target = idOf(step.id);
    return (
      <Row
        key={step.id}
        step={step}
        number={number}
        target={target}
        active={active === target}
        onPick={pick}
      />
    );
  };
  return (
    <nav
      aria-label={label}
      className="sticky top-sticky z-10 -mt-4 min-w-0 self-start bg-surface py-3 split:max-h-[calc(100dvh-var(--sticky-top))] split:overflow-y-auto split:pt-4"
    >
      <div
        ref={slider}
        className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 split:mx-0 split:block split:overflow-visible split:px-0"
      >
        <p aria-hidden className={CAPTION}>
          {label}
        </p>
        <ol className={LIST}>{steps.map((step, index) => row(step, index + 1))}</ol>
        {told ? (
          <div className="shrink-0 split:mt-3 split:border-t split:border-line split:pt-3">
            <p className={CAPTION}>What you told us</p>
            <ul className={LIST}>{row(told)}</ul>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
