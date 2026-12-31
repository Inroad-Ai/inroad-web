"use client";

import { useRef, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { Tabs } from "@/components/ui/Tabs";
import type { ExploreMarket, ExplorePart } from "@/lib/data/explore";
import { countedLabel } from "@/lib/explore/company-facts";
import {
  MAP_METRICS,
  mapHeadline,
  newSince,
  splitParts,
  type MapMetric,
} from "@/lib/explore/market-map";

import { MarketChanges } from "./MarketChanges";
import { MarketCompanyPanel } from "./MarketCompanyPanel";
import { MarketMapBlocks } from "./MarketMapBlocks";
import { MarketPartCard } from "./MarketPartCard";

function OtherParts({
  label,
  parts,
  pickedSlug,
  onPick,
}: {
  label: string;
  parts: readonly ExplorePart[];
  pickedSlug: string;
  onPick: (slug: string) => void;
}) {
  if (parts.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-ink-muted">{label}</span>
      {parts.map((part) => (
        <Chip
          key={part.slug}
          selected={part.slug === pickedSlug}
          onClick={() => onPick(part.slug)}
          className="border-solid"
        >
          {part.name}
        </Chip>
      ))}
    </div>
  );
}

export function MarketMap({ market }: { market: ExploreMarket }) {
  const { parts, companies, slug } = market;
  const [metric, setMetric] = useState<MapMetric>("new");
  const [pickedSlug, setPickedSlug] = useState<string | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const pick = (partSlug: string) => {
    setPickedSlug(partSlug);
    // On a narrow screen the card is below the map, so a pick would seem to do nothing.
    requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: "nearest" }));
  };

  const since = newSince(market.readOn);
  const split = splitParts(parts, metric);
  const picked = parts.find((p) => p.slug === pickedSlug) ?? split.sized[0] ?? parts[0];
  const open = companies.find((c) => c.key === openKey) ?? null;
  const noun = MAP_METRICS.find((m) => m.id === metric)?.label.toLowerCase();

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-sans-semibold text-ink">{mapHeadline(split, metric)}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-muted">Size by</span>
          <Tabs
            items={MAP_METRICS}
            activeId={metric}
            onChange={(id) => setMetric(id as MapMetric)}
          />
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-main-side">
        <div className="min-w-0 space-y-3">
          {split.sized.length > 0 ? (
            <MarketMapBlocks
              parts={split.sized}
              companies={companies}
              metric={metric}
              since={since}
              pickedSlug={picked.slug}
              onPick={pick}
              onOpen={(company) => setOpenKey(company.key)}
            />
          ) : (
            <EmptyBlock title={`Nothing to size by ${noun}`}>
              Pick another count above, or pick a part below to see what we know about it.
            </EmptyBlock>
          )}
          <OtherParts
            label={`No ${noun}:`}
            parts={split.none}
            pickedSlug={picked.slug}
            onPick={pick}
          />
          <OtherParts
            label="Not known:"
            parts={split.unknown}
            pickedSlug={picked.slug}
            onPick={pick}
          />
          <p className="flex flex-wrap justify-between gap-x-5 gap-y-1 text-sm text-ink-muted">
            <span>
              {metric === "new"
                ? `New means started since ${since}. Companies with no known start year are not counted.`
                : metric === "rounds"
                  ? "Rounds in the last 12 months. We count rounds, not dollars."
                  : "Posts in the last 90 days."}
            </span>
            <span>{countedLabel(market.readOn)}</span>
          </p>
        </div>
        <aside className="space-y-4">
          <div ref={cardRef} className="scroll-mb-4">
            <MarketPartCard part={picked} marketSlug={slug} since={since} />
          </div>
          <MarketChanges slug={slug} />
        </aside>
      </div>

      <Drawer
        open={open !== null}
        onClose={() => setOpenKey(null)}
        label={open?.name ?? "Company"}
        side="right"
      >
        {open ? (
          <MarketCompanyPanel company={open} slug={slug} onClose={() => setOpenKey(null)} />
        ) : null}
      </Drawer>
    </>
  );
}
