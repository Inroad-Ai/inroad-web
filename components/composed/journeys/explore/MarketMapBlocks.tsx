"use client";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { ExploreCompany, ExplorePart } from "@/lib/data/explore";
import {
  companiesBehind,
  countOf,
  layoutBlocks,
  namesThatFit,
  partValue,
  shadeOf,
  type MapMetric,
} from "@/lib/explore/market-map";

const SHADES = ["bg-surface-raised", "bg-accent/5", "bg-accent/10", "bg-accent/20"] as const;

/** One block per part, sized by the count. On a phone the blocks stack instead. */
export function MarketMapBlocks({
  parts,
  companies,
  metric,
  since,
  pickedSlug,
  onPick,
  onOpen,
}: {
  /** Biggest first; each has a count of at least one. */
  parts: readonly ExplorePart[];
  companies: readonly ExploreCompany[];
  metric: MapMetric;
  since: number;
  pickedSlug: string;
  onPick: (slug: string) => void;
  onOpen: (company: ExploreCompany) => void;
}) {
  const values = parts.map((part) => partValue(part, metric) ?? 0);
  const blocks = layoutBlocks(values);
  return (
    <ul className="relative space-y-2 sm:-mx-1 sm:h-map sm:space-y-0">
      {parts.map((part, i) => {
        const { left, top, width, height } = blocks[i];
        const behind = companiesBehind(companies, part, metric, since);
        const named = behind.slice(0, namesThatFit(blocks[i]));
        const more = behind.length - named.length;
        const picked = part.slug === pickedSlug;
        return (
          <li
            key={part.slug}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
            className="max-sm:!h-auto max-sm:!w-full sm:absolute sm:p-1"
          >
            <div
              className={`h-full overflow-hidden rounded-card border-2 p-1.5 ${SHADES[shadeOf(values[i], values[0])]} ${
                picked ? "border-accent" : "border-transparent"
              }`}
            >
              <button
                type="button"
                aria-pressed={picked}
                onClick={() => onPick(part.slug)}
                className="block w-full rounded-nest px-2.5 py-2 text-left hover:bg-surface/50"
              >
                <span className="block break-words font-sans-semibold text-ink">{part.name}</span>
                <span className="block text-sm text-ink-muted">{countOf(values[i], metric)}</span>
              </button>
              <div className="flex flex-wrap items-center gap-1.5 px-2 py-1">
                {named.map((company) => (
                  <button
                    key={company.key}
                    type="button"
                    onClick={() => onOpen(company)}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-sm bg-surface/90 py-1 pl-1.5 pr-2.5 text-xs text-ink shadow-sm hover:bg-surface hover:shadow-card"
                  >
                    <CompanyLogo logoUrl={null} seed={company.name} size="xs" />
                    <span className="truncate">{company.name}</span>
                  </button>
                ))}
                {more > 0 ? <span className="text-xs text-ink-muted">{more} more</span> : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
