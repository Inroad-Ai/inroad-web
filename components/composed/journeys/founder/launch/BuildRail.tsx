import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import type { BuildStep, BuildStepId } from "@/lib/founder/build-steps";

export const sectionId = (step: BuildStepId) => `build-${step}`;

const ICON: Record<BuildStepId, string> = {
  product: "globe",
  campaigns: "flag",
  competitors: "target",
  companies: "building",
  people: "users",
  emails: "mail",
  investors: "dollar",
};

/** Every step from a website to people to write to, each with a tick or a count as it happens.
 * A step opens its part of the results. */
export function BuildRail({ steps }: { steps: BuildStep[] }) {
  return (
    <nav aria-label="What we are finding">
      <ol className="flex gap-1.5 max-lg:-mx-1 max-lg:overflow-x-auto max-lg:px-1 max-lg:pb-1 lg:grid lg:gap-1">
        {steps.map((step) => {
          const waiting = step.state === "waiting";
          return (
            <li key={step.id} className="shrink-0">
              <a
                href={`#${sectionId(step.id)}`}
                aria-disabled={waiting || undefined}
                onClick={(event) => {
                  event.preventDefault();
                  document
                    .getElementById(sectionId(step.id))
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm touch:min-h-11 max-lg:border max-lg:border-line ${
                  waiting
                    ? "text-ink-faint"
                    : step.state === "working"
                      ? "bg-accent-subtle font-sans-semibold text-accent-hover"
                      : "text-ink hover:bg-surface-raised"
                }`}
              >
                <Ic n={ICON[step.id]} size="s" />
                <span className="flex-1 whitespace-nowrap">{step.label}</span>
                {step.count !== null ? (
                  <span
                    key={step.count}
                    className="min-w-6 animate-pop-in rounded-chip bg-surface-raised px-1.5 text-center text-xs font-sans-semibold tabular-nums text-ink"
                  >
                    {step.count}
                  </span>
                ) : null}
                {step.state === "working" ? (
                  <Spinner label="Looking" />
                ) : step.state === "done" ? (
                  <span role="img" aria-label="Done" className="text-success">
                    <Ic n="check" size="s" />
                  </span>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                )}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
