"use client";

import { useState, type ReactNode } from "react";

import type { RailStep } from "@/components/ui/StepRail";
import { SmallCard, type SmallCardProps } from "@/components/ui/SmallCard";

import { GreyNote } from "./GreyNote";
import { all, Arriving, ResultSection } from "./ResultSection";

const SHOWN = 2;

export interface SmallItem extends SmallCardProps {
  key: string;
}

/** Any part after the first: the first two, small, and the way to the rest. A part that has not
 * begun is left out, and one that found nothing says what to do about it. */
export function SmallSection({
  step,
  searching,
  title,
  sub,
  items,
  total = items.length,
  words,
  href,
  action,
  empty,
  problem,
}: {
  step: Pick<RailStep, "id" | "label" | "state">;
  /** The search still runs, so the button waits until there is more than what shows here. */
  searching: boolean;
  /** Left out, it is the step's own name. */
  title?: string;
  sub?: string;
  items: SmallItem[];
  /** How many there are, when `items` holds only some. */
  total?: number;
  /** One and many of them, for the button. */
  words: [one: string, many: string];
  /** The page with all of them. Without one, the rest opens here. */
  href?: string;
  /** What the button says, when "See all" does not fit. */
  action?: string;
  /** Said when there are none. */
  empty: ReactNode;
  /** Shown in its place when it could not be read. */
  problem?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (step.state === "pending") return null;
  const running = step.state === "running";
  const more = total > SHOWN;
  const label = action ?? all(total, ...words);
  const button = !items.length
    ? {}
    : href
      ? searching && !more
        ? {}
        : { href, action: label }
      : more
        ? { onAction: () => setOpen(!open), action: open ? "Show fewer" : label }
        : {};
  return (
    <ResultSection id={step.id} title={title ?? step.label} sub={sub} {...button}>
      {problem ??
        (items.length || running ? (
          <Arriving small places={running ? SHOWN : 0}>
            {(open ? items : items.slice(0, SHOWN)).map(({ key, ...item }) => (
              <SmallCard key={key} {...item} />
            ))}
          </Arriving>
        ) : typeof empty === "string" ? (
          <GreyNote>{empty}</GreyNote>
        ) : (
          empty
        ))}
    </ResultSection>
  );
}
