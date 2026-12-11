import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { planFor } from "@/lib/projects/projects";
import type { JourneyKey } from "@/lib/workspace/types";

/** The plan shown before any work starts: each step with whether it runs freely or asks first. */
export function PlanCard({
  journey,
  onRun,
  onCancel,
  runLabel = "Run it",
}: {
  journey: JourneyKey;
  onRun: () => void;
  onCancel?: () => void;
  runLabel?: string;
}) {
  const steps = planFor(journey);
  const seconds = steps.reduce((sum, s) => sum + s.seconds, 0);
  return (
    <div className="rounded-md border border-line-strong bg-surface p-4">
      <p className="text-sm font-sans-semibold text-ink">Here is what I would do</p>
      <ol className="mt-3 divide-y divide-line">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-2xs text-on-ink">
              {i + 1}
            </span>
            <span className="flex-1 text-ink">{s.label}</span>
            <Badge tone={s.permission === "free" ? "neutral" : "amber"}>
              {s.permission === "free" ? "Runs freely" : "Asks first"}
            </Badge>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-ink-muted">
        About {seconds} seconds in test mode. Nothing is sent. Every message waits for your
        approval.
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={onRun}>
          {runLabel}
        </Button>
        {onCancel ? (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Not now
          </Button>
        ) : null}
      </div>
    </div>
  );
}
