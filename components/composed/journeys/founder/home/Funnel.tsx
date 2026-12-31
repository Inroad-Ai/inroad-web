import type { FunnelStep } from "@/lib/founder/daily";

/** How far the companies have got. The bar under each step is its share of the first. */
export function Funnel({ steps }: { steps: FunnelStep[] }) {
  const most = Math.max(1, ...steps.map((step) => step.count));
  return (
    <section
      aria-label="Your pipeline"
      className="grid grid-cols-3 gap-x-3 gap-y-4 rounded-card border border-line bg-surface p-4 sm:grid-cols-5"
    >
      {steps.map((step) => (
        <div key={step.name} className="min-w-0">
          <p className="text-sm text-ink-muted tiny:text-xs">
            <b className="mr-1.5 text-xl text-ink tiny:mr-1">{step.count}</b>
            {step.name}
          </p>
          <span
            aria-hidden
            className="mt-2 block h-2 overflow-hidden rounded-full bg-accent-subtle"
          >
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-full w-full">
              <rect width={(step.count / most) * 100} height="8" className="fill-accent" />
            </svg>
          </span>
        </div>
      ))}
    </section>
  );
}
