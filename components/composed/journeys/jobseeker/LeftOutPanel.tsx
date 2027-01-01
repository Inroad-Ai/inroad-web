"use client";

import { Panel } from "@/components/ui/Panel";
import { useMatch } from "@/lib/data/match";
import { leftOutLine } from "@/lib/data/search-outcome";
import type { MatchSummary } from "@/lib/data/types";

/** Each reason jobs were left out, with how many. */
export function LeftOutList({ leftOut }: { leftOut: MatchSummary["leftOut"] }) {
  return (
    <ul className="grid gap-1 text-sm text-ink">
      {leftOut.map((entry) => (
        <li key={`${entry.name}-${entry.why}`}>{leftOutLine(entry)}</li>
      ))}
    </ul>
  );
}

export function LeftOutPanel() {
  const match = useMatch();
  if (match.status !== "ready" || match.data.leftOut.length === 0) return null;
  return (
    <Panel title="Left out of the last search, and why">
      <LeftOutList leftOut={match.data.leftOut} />
    </Panel>
  );
}
