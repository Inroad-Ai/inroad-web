import type { IndustryProgress } from "@/lib/data/explore";

import { counted } from "./lists";

/** Everything Introlee finds about an industry, in the order it is found. */
export type PartId =
  "companies" | "parts" | "news" | "people" | "problems" | "primer" | "communities";

export interface PartStep {
  id: PartId;
  label: string;
  state: "pending" | "running" | "done" | "failed";
  /** How many were found; null when nothing is counted. */
  count: number | null;
}

/** The goal itself, listed after the parts. */
export const YOURS = {
  id: "industry",
  label: "Your industry",
  icon: "compass",
  state: "done",
  count: null,
} as const;

const PARTS: { id: PartId; label: string; soon: string }[] = [
  {
    id: "companies",
    label: "Companies",
    soon: "We look for them on the web and read their sites.",
  },
  { id: "parts", label: "Parts", soon: "What it splits into, with what we counted in each." },
  { id: "news", label: "News", soon: "Funding, hiring and launches from the last 30 days." },
  { id: "people", label: "People", soon: "Founders, investors and researchers to follow." },
  { id: "problems", label: "Problems", soon: "What its companies say they solve." },
  { id: "primer", label: "Primer", soon: "A short read on how it works, with its sources." },
  { id: "communities", label: "Communities", soon: "Where the people in it meet." },
];

/** Which part a build is on. The names are the steps the API reports. */
const AT: Record<string, number> = {
  search: 0,
  collect: 0,
  sort: 0,
  count: 1,
  moving: 2,
  people: 3,
  problems: 4,
  primer: 5,
  publish: 6,
  copy: 6,
};

/** A build also counts problems, but with the ones it could not name, so that number would
 * drop when the industry opens. */
function foundSoFar(id: PartId, progress: IndustryProgress): number | null {
  if (id === "companies") return progress.companies ?? null;
  if (id === "news") return progress.news ?? null;
  if (id === "people") return progress.people ?? null;
  return null;
}

/** The parts while an industry is being built. `progress` is missing until it has begun.
 * Communities are picked by hand, so the ones there are can show from the start. */
export function buildingParts(
  progress: IndustryProgress | null | undefined,
  communities = 0,
): PartStep[] {
  const at = progress ? (AT[progress.step] ?? 0) : 0;
  return PARTS.map(({ id, label }, index) => {
    const here = id === "communities" && communities > 0;
    return {
      id,
      label,
      state: here || index < at ? "done" : index === at ? "running" : "pending",
      count: here ? communities : progress ? foundSoFar(id, progress) : null,
    };
  });
}

/** One part of an industry that is open: still loading, failed, or here. */
export interface PartRead {
  status: "loading" | "error" | "ready";
  count: number | null;
}

const READ_STATE = { loading: "running", error: "failed", ready: "done" } as const;

/** The parts of an industry that is open. */
export function readyParts(reads: Record<PartId, PartRead>): PartStep[] {
  return PARTS.map(({ id, label }) => ({
    id,
    label,
    state: READ_STATE[reads[id].status],
    count: reads[id].status === "ready" ? reads[id].count : null,
  }));
}

const FOUND: Partial<Record<PartId, [string, string]>> = {
  companies: ["company", "companies"],
  news: ["story", "stories"],
  people: ["person", "people"],
};

/** What to say in a part's place while it is on its way. */
export function onTheWay(id: PartId, progress: IndustryProgress | null | undefined): string {
  const words = FOUND[id];
  const found = progress ? foundSoFar(id, progress) : null;
  if (words && found) {
    const done = (AT[progress?.step ?? ""] ?? 0) > PARTS.findIndex((part) => part.id === id);
    return `${counted(found, ...words)} found${done ? "" : " so far"}.`;
  }
  if (id === "companies" && progress?.step === "collect" && progress.sites_total)
    return `${progress.sites_read ?? 0} of ${progress.sites_total} websites read.`;
  return PARTS.find((part) => part.id === id)?.soon ?? "";
}

/** The heading of a part after the first, once there is something in it. */
export function partTitle(id: PartId, count: number): string | undefined {
  if (!count) return undefined;
  if (id === "parts") return `${counted(count, "part", "parts")} of this industry`;
  if (id === "news") return counted(count, "news story", "news stories");
  if (id === "people") return `${counted(count, "person", "people")} to follow`;
  if (id === "problems") return `${counted(count, "problem", "problems")} they solve`;
  if (id === "communities") return counted(count, "community", "communities");
  return undefined;
}

const DAY_MS = 86_400_000;

/** A pipeline started in the last day, when what was found is still the news. */
export const isNewPipeline = (createdAt: number | undefined, now: number): boolean =>
  createdAt !== undefined && now - createdAt < DAY_MS;
