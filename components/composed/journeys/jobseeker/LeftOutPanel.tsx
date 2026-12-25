"use client";

import { Panel } from "@/components/ui/Panel";
import { useMatch } from "@/lib/data/match";

export function LeftOutPanel() {
  const match = useMatch();
  if (match.status !== "ready" || match.data.leftOut.length === 0) return null;
  return (
    <Panel title="Left out of the last search, and why">
      <ul className="grid gap-1 text-sm text-ink">
        {match.data.leftOut.map((entry) => (
          <li key={`${entry.name}-${entry.why}`}>
            {entry.why}
            {entry.count === null ? "" : ` (${entry.count})`}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
