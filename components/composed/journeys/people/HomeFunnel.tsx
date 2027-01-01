import type { Stage } from "@/lib/data/meet-home";

const COLUMNS: Record<number, string> = {
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
  7: "sm:grid-cols-7",
};

/** How far the search has come, drawn like the founder's Home. The bar under each step is
 * its share of the largest number. */
export function HomeFunnel({ stages }: { stages: Stage[] }) {
  const most = Math.max(1, ...stages.map((stage) => stage.value));
  return (
    <section
      aria-label="From search to meeting"
      className={`grid grid-cols-3 gap-x-3 gap-y-4 rounded-card border border-line bg-surface p-4 ${COLUMNS[stages.length] ?? "sm:grid-cols-6"}`}
    >
      {stages.map((stage) => (
        <div key={stage.label} className="flex min-w-0 flex-col justify-between">
          <p className="break-words text-sm text-ink-muted tiny:text-xs">
            <b className="mr-1.5 text-xl text-ink tiny:mr-1">{stage.value}</b>
            {stage.label}
          </p>
          <span
            aria-hidden
            className="mt-2 block h-2 overflow-hidden rounded-full bg-accent-subtle"
          >
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-full w-full">
              <rect width={(stage.value / most) * 100} height="8" className="fill-accent" />
            </svg>
          </span>
        </div>
      ))}
    </section>
  );
}
