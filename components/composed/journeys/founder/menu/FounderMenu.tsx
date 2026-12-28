"use client";

import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { useDealCalls } from "@/lib/data/founder-deals";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import {
  barHeights,
  FIRST_CUSTOMERS,
  founderMenuCounts,
  type FounderMenuCounts,
} from "@/lib/founder/menu";
import { useGoals } from "@/lib/workspace/goals";

export type FounderCount = "founder-companies" | "founder-emails" | "founder-deals";

const HEIGHTS = ["h-1", "h-1.5", "h-2", "h-3", "h-3.5"];

/** Reads what the founder menu counts. Mounted only for a founder goal, so other journeys
 * read nothing. */
function WithCounts({ children }: { children: (counts: FounderMenuCounts) => React.ReactNode }) {
  const { active } = useGoals();
  return active?.journey === "founder" ? <ForGoal goalId={active.id}>{children}</ForGoal> : null;
}

function ForGoal({
  goalId,
  children,
}: {
  goalId: string;
  children: (counts: FounderMenuCounts) => React.ReactNode;
}) {
  const { current } = useProductChoice(goalId);
  return current ? (
    <ForProduct target={{ goalId, productId: current.id }}>{children}</ForProduct>
  ) : null;
}

function ForProduct({
  target,
  children,
}: {
  target: ProductRef;
  children: (counts: FounderMenuCounts) => React.ReactNode;
}) {
  const search = useFounderSearch(target);
  const contacts = useFounderContacts(target.goalId);
  const calls = useDealCalls(target.goalId);
  return children(
    founderMenuCounts(
      search.status === "ready" ? search.data : null,
      contacts.status === "ready" ? contacts.data : [],
      target.productId,
      calls.status === "ready" ? calls.data : [],
    ),
  );
}

/** The number beside a founder menu entry, or the small bars beside Deals. */
export function FounderNavCount({ of }: { of: FounderCount }) {
  return (
    <WithCounts>
      {(counts) => {
        if (of === "founder-deals") {
          if (!counts.deals.some((deal) => deal.count)) return null;
          const heights = barHeights(counts.deals.map((deal) => deal.count));
          return (
            <span className="n ml-auto">
              <span aria-hidden className="flex h-3.5 items-end gap-0.5">
                {counts.deals.map((deal, index) => (
                  <span
                    key={deal.label}
                    className={`w-1 rounded-sm ${deal.count ? "bg-accent" : "bg-line-strong"} ${HEIGHTS[heights[index]]}`}
                  />
                ))}
              </span>
              <span className="sr-only">
                {counts.deals.map((deal) => `${deal.label} ${deal.count}`).join(", ")}
              </span>
            </span>
          );
        }
        if (of === "founder-emails") {
          return counts.emails ? (
            <span className="n ml-auto text-xs">
              <span className="rounded-chip bg-accent-subtle px-1.5 py-0.5 font-sans-semibold text-accent-hover">
                {counts.emails}
              </span>
              <span className="sr-only"> to read</span>
            </span>
          ) : null;
        }
        return counts.companies ? (
          <span className="n ml-auto text-xs text-ink-muted">{counts.companies}</span>
        ) : null;
      }}
    </WithCounts>
  );
}

const SEGMENTS = Array.from({ length: FIRST_CUSTOMERS }, (_, index) => index);

/** How far the pipeline is, inside the pipeline card: a segment per customer, then a line. */
export function FounderProgress() {
  return (
    <WithCounts>
      {(counts) => (
        <span className="mt-1.5 block basis-full text-xs">
          <span aria-hidden className="mb-1.5 flex gap-1">
            {SEGMENTS.map((segment) => (
              <span
                key={segment}
                className={`h-1 flex-1 rounded-full ${segment < counts.customers ? "bg-on-ink" : "bg-on-ink/30"}`}
              />
            ))}
          </span>
          {counts.progress}
        </span>
      )}
    </WithCounts>
  );
}
