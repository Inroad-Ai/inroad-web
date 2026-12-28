"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { GoalResearch } from "@/lib/api-client/client";
import { shownFindings } from "@/lib/journeys/research";

const SHOWN_AT_FIRST = 5;

/** What agents' research found on the web for a goal, each with the page it is from. */
export function FindingsPanel({ findings }: { findings: GoalResearch["findings"] }) {
  const [all, setAll] = useState(false);
  const items = shownFindings(findings);
  if (items.length === 0) return null;
  const more = items.length > SHOWN_AT_FIRST;
  return (
    <Panel
      title="What our research found"
      action={
        more ? (
          <Button variant="ghost" size="xs" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show all ${items.length}`}
          </Button>
        ) : null
      }
    >
      <ul className="divide-y divide-line">
        {(all ? items : items.slice(0, SHOWN_AT_FIRST)).map((item) => (
          <li key={`${item.name}-${item.detail}`} className="py-3 text-sm">
            <p className="font-sans-semibold text-ink">{item.name}</p>
            <p className="mt-1 text-ink-muted">{item.detail}</p>
            <TextLink href={item.href} external className="mt-1 inline-block text-xs">
              {item.source}
            </TextLink>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
