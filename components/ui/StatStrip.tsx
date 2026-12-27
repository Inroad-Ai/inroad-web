import type { ReactNode } from "react";

/** A row of numbers the server gave, each with what it counts. */
export function StatStrip({ items }: { items: { value: ReactNode; label: string }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3 rounded-card border border-line bg-surface px-5 py-4">
      {items.map((item) => (
        <div key={item.label} className="flex flex-row-reverse items-baseline justify-end gap-1.5">
          <dt className="text-sm text-ink-muted">{item.label}</dt>
          <dd className="text-2xl font-sans-semibold tabular-nums text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
