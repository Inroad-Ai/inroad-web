"use client";

import { useRef, useState } from "react";

import type { IndustryProgress } from "@/lib/data/explore";
import type { EarlyResults } from "@/lib/data/explore-preview";
import { buildingParts, onTheWay } from "@/lib/explore/industry-steps";

import { BuildProgress } from "./BuildProgress";
import { EarlyCards } from "./EarlyCards";
import { IndustryRail } from "./IndustryRail";
import { ResultPanel, type Opened } from "./ResultPanel";
import { ResultSection } from "./ResultSection";

/** An industry while IntroLee researches it: the step in hand on top, and each part below
 * filling in by itself, card by card, as it is found. */
export function IndustryBuilding({
  name,
  progress,
  found,
}: {
  name: string;
  progress?: IndustryProgress | null;
  found?: EarlyResults;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  // The last step sends no cards: the ones on screen stay until the industry opens.
  const last = useRef(found);
  if (found) last.current = found;
  const shown = found ?? last.current;
  const parts = buildingParts(progress, shown?.communities.length);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <BuildProgress name={name} progress={progress} />
      <IndustryRail parts={parts}>
        {parts.map((part) => (
          <ResultSection
            key={part.id}
            id={part.id}
            title={part.label}
            sub={onTheWay(part.id, progress)}
          >
            <EarlyCards id={part.id} found={shown} onOpen={setOpened} />
          </ResultSection>
        ))}
      </IndustryRail>
      {opened ? (
        <ResultPanel opened={opened} slug="" name={name} onClose={() => setOpened(null)} />
      ) : null}
    </div>
  );
}
