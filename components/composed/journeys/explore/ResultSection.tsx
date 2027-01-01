import type { ReactNode } from "react";

import { Waiting } from "@/components/composed/journeys/founder/launch/BuildSection";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import type { Reloadable } from "@/lib/data/types";
import type { PartId } from "@/lib/explore/industry-steps";

import { partId } from "./IndustryRail";

/** One part of an industry: what it is, how many, and what was found. */
export function ResultSection({
  id,
  title,
  sub,
  href,
  action,
  children,
}: {
  id: PartId;
  title: string;
  sub?: string;
  href?: string;
  /** What the button says, such as "See all 14 people". */
  action?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={partId(id)}
      className="min-w-0 animate-fade-up scroll-mt-14 split:scroll-mt-sticky"
    >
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

/** What a part shows: its place held while it loads, what went wrong, or what was found. */
export function PartBody<T>({
  read,
  what,
  children,
}: {
  read: Reloadable<T | null>;
  /** Said when it fails, such as "the people". */
  what: string;
  children: (data: T | null) => ReactNode;
}) {
  if (read.status === "loading") return <Waiting />;
  if (read.status === "error")
    return <ErrorBlock what={what} message={read.message} onRetry={read.reload} />;
  return <>{children(read.data)}</>;
}

/** A part with nothing in it. */
export function Nothing({ children }: { children: ReactNode }) {
  return <p className="text-sm text-ink-muted">{children}</p>;
}
