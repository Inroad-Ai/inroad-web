"use client";

import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import type { GoalResearchView } from "@/hooks/useGoalResearch";

import { FINDINGS_ID } from "./FindingsPanel";

/** The next steps agents suggested for a goal. Pressing one starts a run on that angle. */
export function NextSteps({ view }: { view: GoalResearchView }) {
  const steps = view.research?.suggestions ?? [];
  const problem = view.startError ? <Notice className="mt-2">{view.startError}</Notice> : null;
  // "Research again" can fail too, on a goal that has no next steps.
  if (!steps.length) return problem ? <div className="mb-4">{problem}</div> : null;
  return (
    <section className="mb-8 mt-8">
      <h2 className="font-display text-xl text-ink">What to look into next</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {view.busy ? (
          <>
            Research is running. New results show at the top of{" "}
            <TextLink href={`#${FINDINGS_ID}`}>what we found</TextLink>.
          </>
        ) : (
          "Press one and we research it now."
        )}
      </p>
      {problem}
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {steps.map((s, i) => {
          const running = view.picked === s.label;
          return (
            <li key={s.label}>
              <button
                type="button"
                disabled={view.busy}
                aria-busy={running || undefined}
                onClick={() => void view.start(i, s.label)}
                className={`group flex h-full w-full items-start gap-3 rounded-card border bg-surface p-4 text-left text-sm shadow-sm transition duration-fast ease-standard enabled:hover:border-accent-line enabled:hover:bg-accent-subtle enabled:active:translate-y-px ${
                  running ? "border-accent-line bg-accent-subtle" : "border-line"
                } ${view.busy && !running ? "opacity-50" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-sans-semibold text-ink">{s.label}</span>
                  {s.reason ? (
                    <span className="mt-0.5 block text-ink-muted">{s.reason}</span>
                  ) : null}
                </span>
                <span className="mt-0.5 shrink-0 text-accent">
                  {running ? <Spinner label="Researching this" /> : <Ic n="arrow" size="s" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
