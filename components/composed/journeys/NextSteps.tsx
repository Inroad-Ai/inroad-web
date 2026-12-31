"use client";

import { useRouter } from "next/navigation";

import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { StepMark } from "@/components/ui/StepMark";
import { TextLink } from "@/components/ui/TextLink";
import type { GoalResearchView } from "@/hooks/useGoalResearch";

/** The next steps agents suggested for a goal. Pressing one starts a run on that angle and
 * opens the page where its results arrive. */
export function NextSteps({
  view,
  narrow = false,
}: {
  view: GoalResearchView;
  /** One under the other, for half a page. */
  narrow?: boolean;
}) {
  const router = useRouter();
  const steps = view.research?.suggestions ?? [];
  const problem = view.startError ? <Notice className="mt-2">{view.startError}</Notice> : null;
  // "Research again" can fail too, on a goal that has no next steps.
  if (!steps.length) return problem ? <div className="mb-4">{problem}</div> : null;
  return (
    <section className={narrow ? "" : "mb-8 mt-8"}>
      <h2 className="font-display text-xl text-ink">What to look into next</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {view.busy ? (
          <>
            Research is running. <TextLink href="/findings">Watch the results arrive</TextLink>.
          </>
        ) : (
          "Press one and we research it now."
        )}
      </p>
      {problem}
      <ul className={`mt-3 grid gap-2 ${narrow ? "" : "sm:grid-cols-2"}`}>
        {steps.map((s, i) => {
          const running = view.picked === s.label;
          return (
            <li key={s.label} className={narrow ? "" : "sm:last:odd:col-span-2"}>
              <button
                type="button"
                disabled={view.busy}
                aria-busy={running || undefined}
                onClick={() => {
                  void view.start(i, s.label);
                  router.push("/findings");
                }}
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
                  {running ? <StepMark state="running" /> : <Ic n="arrow" size="s" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
