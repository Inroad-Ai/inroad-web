"use client";

import { useRef, useState } from "react";

import { LiveLayout } from "@/components/composed/live-search/LiveLayout";
import { SmallSection, type SmallItem } from "@/components/composed/live-search/SmallSection";
import type { IndustryProgress } from "@/lib/data/explore";
import type { EarlyResults } from "@/lib/data/explore-preview";
import {
  buildingParts,
  onTheWay,
  partTitle,
  YOURS,
  type PartId,
} from "@/lib/explore/industry-steps";
import { counted } from "@/lib/explore/lists";

import { BuildProgress } from "./BuildProgress";
import { EarlyCompanies } from "./EarlyCompanies";
import { railOf } from "./industry-rail";
import { communityItem, partItem, personItem, problemItem, storyItem } from "./part-items";
import { ResultPanel, type OnOpen, type Opened } from "./ResultPanel";
import { YourIndustry } from "./YourIndustry";

const WORDS: Record<PartId, [string, string]> = {
  companies: ["company", "companies"],
  parts: ["part", "parts"],
  news: ["story", "stories"],
  people: ["person", "people"],
  problems: ["problem", "problems"],
  primer: ["primer", "primers"],
  communities: ["community", "communities"],
};

/** Only people and stories open in the panel: the rest has no more to show yet than its card. */
function itemsOf(id: PartId, found: EarlyResults | undefined, onOpen: OnOpen): SmallItem[] {
  if (!found) return [];
  if (id === "parts") return found.parts.map(partItem);
  if (id === "news") return found.news.map((move) => storyItem(move, onOpen));
  if (id === "people") return found.people.map((person) => personItem(person, onOpen, true));
  if (id === "problems") return found.problems.map(problemItem);
  if (id === "communities") return found.communities.map(communityItem);
  return [];
}

/** An industry while Introlee researches it: the step in hand on top, and each part below
 * filling in by itself, card by card, as it is found. */
export function IndustryBuilding({
  name,
  progress,
  found,
  mine = false,
}: {
  name: string;
  progress?: IndustryProgress | null;
  found?: EarlyResults;
  /** It is the industry of their own pipeline, which they can change. */
  mine?: boolean;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  // The last step sends no cards: the ones on screen stay until the industry opens.
  const last = useRef(found);
  if (found) last.current = found;
  const shown = found ?? last.current;
  const steps = railOf(buildingParts(progress, shown?.communities.length));
  const [companies, ...others] = steps;
  const count = companies.count ?? 0;
  return (
    <>
      <LiveLayout
        band={<BuildProgress name={name} progress={progress} />}
        steps={steps}
        told={mine ? YOURS : undefined}
        searching
      >
        <EarlyCompanies
          companies={shown?.companies ?? []}
          title={count ? `${counted(count, "company", "companies")} so far` : "Companies"}
        />
        {others.map((step) => {
          const id = step.id as PartId;
          const items = itemsOf(id, shown, setOpened);
          // The cards come a moment after the step that found them.
          const state = step.state === "done" && !items.length ? "running" : step.state;
          return (
            <SmallSection
              key={id}
              step={{ ...step, state }}
              searching
              title={partTitle(id, items.length)}
              sub={items.length ? undefined : onTheWay(id, progress)}
              items={items}
              words={WORDS[id]}
              empty={null}
            />
          );
        })}
        {mine ? <YourIndustry name={name} /> : null}
      </LiveLayout>
      {opened ? (
        <ResultPanel opened={opened} slug="" name={name} onClose={() => setOpened(null)} />
      ) : null}
    </>
  );
}
