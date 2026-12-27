import type { Progress } from "@/lib/projects/projects";

const FILL = {
  done: "bg-accent",
  running: "bg-signal-amber animate-shimmer",
  waiting: "bg-signal-amber",
  pending: "bg-line",
} as const;

/** One segment per step. Amber marks where the project is now, never decoration. */
export function RouteLine({ progress }: { progress: Progress }) {
  return (
    <div className="flex gap-1" role="img" aria-label="Project progress">
      {progress.steps.map(({ step, state }) => (
        <span
          key={step.id}
          title={`${step.label}: ${state}`}
          className={`h-1.5 flex-1 rounded-full ${FILL[state]}`}
        />
      ))}
    </div>
  );
}
