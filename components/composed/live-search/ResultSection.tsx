import type { ReactNode } from "react";

import {
  CardSkeleton,
  CardsSkeleton,
  SmallCardSkeleton,
} from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";

/** Where a step of the rail scrolls to. */
export const sectionId = (step: string) => `build-${step}`;

/** How many full cards the first part shows. */
export const FULL_CARDS = 4;

/** One part of the results: what it is, how many, the best few, and the way to all of them.
 * The button sits beside the title, and under the cards where there is no room for it there. */
export function ResultSection({
  id,
  title,
  sub,
  href,
  onAction,
  action,
  children,
}: {
  /** The step that fills it. */
  id: string;
  title: string;
  sub?: string;
  /** Where the button goes, or what it does. */
  href?: string;
  onAction?: () => void;
  /** What the button says, such as "See all 14 competitors". */
  action?: string;
  children: ReactNode;
}) {
  const go = href ? { href } : onAction ? { onClick: onAction } : null;
  return (
    <section
      id={sectionId(id)}
      className="grid min-w-0 animate-fade-up scroll-mt-[var(--part-gap)] grid-cols-1 gap-x-4 gap-y-3 pair:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div className="min-w-0">
        <h3 className="break-words text-lg font-sans-semibold text-ink">{title}</h3>
        {sub ? <p className="text-sm text-ink-muted">{sub}</p> : null}
      </div>
      {go && action ? (
        <div className="order-last grid pair:order-none pair:self-end">
          <Button {...go} size="sm" variant="quiet">
            {action}
          </Button>
        </div>
      ) : null}
      <div className="col-span-full min-w-0">{children}</div>
    </section>
  );
}

/** What a part's button says. */
export const all = (count: number, one: string, many: string) =>
  count === 1 ? `See the ${one}` : `See all ${count.toLocaleString("en-US")} ${many}`;

/** Holds the place of a part that is on its way. */
export function Waiting() {
  return (
    <div aria-hidden>
      <CardsSkeleton label="On the way" cards={2} />
    </div>
  );
}

/** A list whose items appear one after the other. While more can come, `places` keeps that many
 * places on the page, the empty ones grey. A phone shows one empty place. */
export function Arriving({
  children,
  columns = 2,
  places = 0,
  small = false,
}: {
  children: ReactNode[];
  columns?: 1 | 2;
  places?: number;
  small?: boolean;
}) {
  const empty = Math.max(0, places - children.length);
  return (
    <ul className={`grid grid-cols-1 gap-3 ${columns === 2 ? "pair:grid-cols-2" : ""}`}>
      {children.map((child, index) => (
        <li
          key={(child as { key?: string | null } | null)?.key ?? index}
          className="min-w-0 animate-fade-up"
          style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}
        >
          {child}
        </li>
      ))}
      {Array.from({ length: empty }, (_, index) => (
        <li
          key={`empty-${index}`}
          aria-hidden
          className={`min-w-0 ${index ? "hidden pair:block" : ""}`}
        >
          {small ? <SmallCardSkeleton /> : <CardSkeleton />}
        </li>
      ))}
    </ul>
  );
}
