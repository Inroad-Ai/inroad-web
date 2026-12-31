import type { ReactNode } from "react";

/** A row of numbers the server gave, each with what it counts. They share the width evenly with
 * a line between them, and go onto a second row where they do not fit. `inset` sits inside a
 * card. */
export function StatStrip({
  items,
  inset = false,
}: {
  items: { value: ReactNode; label: string }[];
  inset?: boolean;
}) {
  if (!items.length) return null;
  const frame = inset ? "border-y border-line" : "rounded-card border border-line bg-surface";
  const columns = inset
    ? "grid-cols-[repeat(auto-fit,minmax(5.25rem,1fr))]"
    : "grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]";
  return (
    <div className={`overflow-hidden ${frame}`}>
      {/* Every number draws a line on its left and above it, and the outer ones fall outside. */}
      <dl className={`-ml-px -mt-px grid ${columns}`}>
        {items.map((item) => (
          <div
            key={item.label}
            className={`flex min-w-0 flex-col-reverse justify-end border-l border-t border-line ${
              inset ? "px-3 py-2.5" : "px-5 py-4"
            }`}
          >
            <dt className={inset ? "text-xs text-ink-muted" : "text-sm text-ink-muted"}>
              {item.label}
            </dt>
            <dd
              className={`font-sans-semibold tabular-nums text-ink ${inset ? "text-lg" : "text-2xl"}`}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
