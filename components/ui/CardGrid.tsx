import type { ReactNode } from "react";

const STEP_MS = 40;
const LAST_STEP = 8;

/** A grid of cards that come in one after the other. Two in a row next to an aside, three where
 * the page has the whole width. */
export function CardGrid<T>({
  items,
  keyOf,
  wide = false,
  children,
}: {
  items: readonly T[];
  keyOf: (item: T) => string;
  /** The page has no aside. */
  wide?: boolean;
  children: (item: T) => ReactNode;
}) {
  return (
    <ul className={`grid grid-cols-1 gap-3 md:grid-cols-2 ${wide ? "xl:grid-cols-3" : ""}`}>
      {items.map((item, index) => (
        <li
          key={keyOf(item)}
          className="min-w-0 animate-fade-up"
          style={{ animationDelay: `${Math.min(index, LAST_STEP) * STEP_MS}ms` }}
        >
          {children(item)}
        </li>
      ))}
    </ul>
  );
}
