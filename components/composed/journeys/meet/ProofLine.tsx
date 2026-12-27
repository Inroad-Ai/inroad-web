"use client";

import { useEffect, useState, type RefObject } from "react";

/** A curve from the chosen proof card to the first line that uses it. Nothing is
 * drawn when the two are stacked, or no line uses it. */
export function ProofLine({
  within,
  id,
  version,
}: {
  within: RefObject<HTMLElement | null>;
  id: string | null;
  /** Changes when the lines on screen change. */
  version: string;
}) {
  const [points, setPoints] = useState<[number, number, number, number] | null>(null);

  useEffect(() => {
    const box = within.current;
    if (!box || !id) return setPoints(null);
    const measure = () => {
      const card = box.querySelector(`[data-proof="${CSS.escape(id)}"]`);
      const line = box.querySelector(`[data-uses~="${CSS.escape(id)}"]`);
      if (!card || !line) return setPoints(null);
      const at = box.getBoundingClientRect();
      const from = card.getBoundingClientRect();
      const to = line.getBoundingClientRect();
      if (to.left <= from.right) return setPoints(null);
      setPoints([
        from.right - at.left,
        from.top + from.height / 2 - at.top,
        to.left - at.left,
        to.top + to.height / 2 - at.top,
      ]);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [within, id, version]);

  if (!points) return null;
  const [x1, y1, x2, y2] = points;
  const middle = (x1 + x2) / 2;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-accent"
    >
      <path
        d={`M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx={x1} cy={y1} r="4" fill="currentColor" />
      <circle cx={x2} cy={y2} r="4" fill="currentColor" />
    </svg>
  );
}
