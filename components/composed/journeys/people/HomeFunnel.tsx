import type { Stage } from "@/lib/data/meet-home";
import { riverPath } from "@/lib/data/meet-home";

const WIDTH = 1140;
const HEIGHT = 92;
const COLUMNS: Record<number, string> = {
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
  7: "sm:grid-cols-7",
};
const tone = (name: string) => ({ stopColor: `rgb(var(--color-${name}))` });

/** The narrowing band: how many at each step, and a shape that thins with them. */
export function HomeFunnel({ stages }: { stages: Stage[] }) {
  return (
    <section
      aria-label="From search to meeting"
      className="rounded-card border border-accent-line bg-surface p-4 max-sm:order-last"
    >
      <ul
        className={`grid grid-cols-3 gap-x-3 gap-y-3 ${COLUMNS[stages.length] ?? "sm:grid-cols-6"}`}
      >
        {stages.map((stage) => (
          <li key={stage.label} className="min-w-0 sm:flex sm:items-baseline sm:gap-2">
            <b className="block text-xl text-ink">{stage.value}</b>
            <span className="break-words text-sm text-ink-muted">{stage.label}</span>
          </li>
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden
        className="mt-3 block h-16 w-full sm:h-24"
      >
        <defs>
          <linearGradient id="meet-river" x1="0" x2="1">
            <stop offset="0" style={tone("accent-subtle")} />
            <stop offset="0.5" style={tone("accent-line")} />
            <stop offset="1" style={tone("accent")} />
          </linearGradient>
        </defs>
        <path
          d={riverPath(
            stages.map((s) => s.value),
            WIDTH,
            HEIGHT,
          )}
          fill="url(#meet-river)"
        />
        {stages.slice(1).map((stage, i) => {
          const x = (WIDTH / stages.length) * (i + 1);
          return (
            <line
              key={stage.label}
              x1={x}
              x2={x}
              y1={0}
              y2={HEIGHT}
              className="stroke-surface"
              strokeWidth={3}
            />
          );
        })}
      </svg>
    </section>
  );
}
