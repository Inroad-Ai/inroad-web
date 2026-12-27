import { Avatar } from "@/components/ui/Avatar";
import type { CallPerson } from "@/lib/api-client/meet-calls-pending";
import { historySteps, type Step } from "@/lib/data/conversations";
import { metLine } from "@/lib/data/calls";

function detailOf(step: Step, person: CallPerson): string {
  if (step.label === "Found") return person.common_ground?.[0]?.text ?? "";
  if (step.label === "Met") return `${person.meeting?.duration_minutes} minutes`;
  return "";
}

function Timeline({ person }: { person: CallPerson }) {
  const steps = historySteps(person);
  return (
    <ol className="mt-6 grid gap-4 md:flex md:gap-0">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          // A fifth each, so two points sit as close together as five would.
          <li key={step.label} className="relative min-w-0 pl-7 md:w-1/5 md:pl-0 md:pr-4 md:pt-6">
            {last ? null : (
              <span
                aria-hidden
                className="absolute -bottom-4 left-1.5 top-2 w-0.5 bg-success/50 md:bottom-auto md:left-0 md:right-0 md:top-1.5 md:h-0.5 md:w-auto"
              />
            )}
            <span
              aria-hidden
              className={`absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 md:top-0 ${
                last ? "border-accent-subtle bg-accent" : "border-success-subtle bg-success"
              }`}
            />
            <span className="block text-sm text-ink-muted">{step.date ?? "Next"}</span>
            <span className="block break-words text-sm font-sans-semibold text-ink">
              {step.label}
            </span>
            <span className="block break-words text-xs text-ink-muted">
              {detailOf(step, person)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The green band: that they met, when, and how it got there. */
export function MetBand({
  person,
  met,
  wanted,
}: {
  person: CallPerson;
  met: number;
  wanted: number | undefined;
}) {
  if (!person.meeting) return null;
  return (
    <section className="rounded-card border border-success/30 bg-gradient-to-br from-success-subtle via-paper to-accent-subtle/40 px-6 py-5">
      <div className="flex items-center gap-4">
        <Avatar name={person.name} size="xl" />
        <div className="min-w-0">
          <h2 className="break-words text-2xl font-sans-semibold text-ink">
            You met {person.name}
          </h2>
          <p className="text-base text-ink-muted">{metLine(person.meeting, met, wanted)}</p>
        </div>
      </div>
      <Timeline person={person} />
    </section>
  );
}
