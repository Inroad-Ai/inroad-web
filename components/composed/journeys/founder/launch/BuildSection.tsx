import type { ReactNode } from "react";

import { CardsSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import type { BuildStepId } from "@/lib/founder/build-steps";

import { sectionId } from "./BuildRail";

/** One part of the results: what it is, how many, the best few, and the way to all of them. */
export function BuildSection({
  id,
  title,
  sub,
  href,
  action,
  children,
}: {
  id: BuildStepId;
  title: string;
  sub?: string;
  href?: string;
  /** What the button says, such as "See all 14 competitors". */
  action?: string;
  children: ReactNode;
}) {
  return (
    <section id={sectionId(id)} className="animate-fade-up scroll-mt-14 split:scroll-mt-sticky">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="text-lg font-sans-semibold text-ink">{title}</h3>
          {sub ? <p className="text-sm text-ink-muted">{sub}</p> : null}
        </div>
        {href && action ? (
          <Button href={href} size="sm" variant="quiet">
            {action}
          </Button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** What a part's button says. */
export const all = (count: number, one: string, many: string) =>
  count === 1 ? `See the ${one}` : `See all ${count} ${many}`;

/** Holds the place of a part that is on its way. */
export function Waiting() {
  return (
    <div aria-hidden>
      <CardsSkeleton label="On the way" cards={2} />
    </div>
  );
}

/** A list whose items appear one after the other. */
export function Arriving({ children, columns = 2 }: { children: ReactNode[]; columns?: 1 | 2 }) {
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
    </ul>
  );
}
