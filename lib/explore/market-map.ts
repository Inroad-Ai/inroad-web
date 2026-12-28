import type { ExploreCompany, ExploreCount, ExplorePart } from "@/lib/data/explore";

/** What the market map shows: which parts get a block, how big it is and the
 * words on it. A count that is not known never gets a block or reads as 0. */

export type MapMetric = "new" | "rounds" | "hiring";

export const MAP_METRICS: { id: MapMetric; label: string }[] = [
  { id: "new", label: "New companies" },
  { id: "rounds", label: "Funding rounds" },
  { id: "hiring", label: "Hiring posts" },
];

const NOUNS: Record<MapMetric, [one: string, many: string]> = {
  new: ["new company", "new companies"],
  rounds: ["funding round", "funding rounds"],
  hiring: ["hiring post", "hiring posts"],
};

export function partValue(part: ExplorePart, metric: MapMetric): number | null {
  if (metric === "new") return part.newCompanies;
  return metric === "rounds" ? part.rounds12m : part.hiring90d;
}

export function countOf(value: number, metric: MapMetric): string {
  const [one, many] = NOUNS[metric];
  return `${value.toLocaleString("en-US")} ${value === 1 ? one : many}`;
}

/** Sourcing calls a company new when it started in the year of the count or the year before. */
export function newSince(readOn: string): number {
  return Number(readOn.slice(0, 4)) - 1;
}

export interface MapParts {
  /** Biggest first; each has at least one. */
  sized: ExplorePart[];
  none: ExplorePart[];
  unknown: ExplorePart[];
}

export function splitParts(parts: readonly ExplorePart[], metric: MapMetric): MapParts {
  const value = (part: ExplorePart) => partValue(part, metric);
  return {
    sized: parts
      .filter((p) => (value(p) ?? 0) > 0)
      .sort((a, b) => (value(b) ?? 0) - (value(a) ?? 0) || a.name.localeCompare(b.name)),
    none: parts.filter((p) => value(p) === 0),
    unknown: parts.filter((p) => value(p) === null),
  };
}

export function mapHeadline({ sized, none }: MapParts, metric: MapMetric): string {
  const many = NOUNS[metric][1];
  if (sized.length === 0)
    return none.length > 0 ? `No part has ${many} yet` : `We do not know the ${many} yet`;
  const top = sized.filter((p) => partValue(p, metric) === partValue(sized[0], metric));
  if (top.length === 1) return `${top[0].name} has the most ${many}`;
  if (top.length === 2) return `${top[0].name} and ${top[1].name} have the most ${many}`;
  return `${top.length} parts share the most ${many}`;
}

/** A block's place on the map, in percent of the map's width and height. */
export interface Block {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The smallest share of the map a block may take, so its name still fits. */
const MIN_SHARE = 0.09;
/** Width over height of the map the blocks are laid out in. */
const MAP_SHAPE = 1.2;

/** Fills the map with one block per value (biggest first), as close to square
 * as it can: each strip runs along the shorter side of the space that is left. */
export function layoutBlocks(values: readonly number[]): Block[] {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return [];
  const raised = values.map((v) => Math.max(v / total, MIN_SHARE));
  const sum = raised.reduce((a, b) => a + b, 0);
  const areas = raised.map((share) => (share / sum) * MAP_SHAPE);

  const blocks: Block[] = [];
  let [x, y, w, h] = [0, 0, MAP_SHAPE, 1];
  let next = 0;
  while (next < areas.length) {
    const side = Math.min(w, h);
    const worst = (strip: number[]) => {
      const depth = strip.reduce((a, b) => a + b, 0) / side;
      return Math.max(...strip.map((a) => Math.max(a / depth / depth, (depth * depth) / a)));
    };
    const strip = [areas[next]];
    while (
      next + strip.length < areas.length &&
      worst([...strip, areas[next + strip.length]]) <= worst(strip)
    )
      strip.push(areas[next + strip.length]);

    const depth = strip.reduce((a, b) => a + b, 0) / side;
    const upright = w >= h;
    let along = upright ? y : x;
    for (const area of strip) {
      const length = area / depth;
      const box = upright ? [x, along, depth, length] : [along, y, length, depth];
      blocks.push({
        left: (box[0] / MAP_SHAPE) * 100,
        top: box[1] * 100,
        width: (box[2] / MAP_SHAPE) * 100,
        height: box[3] * 100,
      });
      along += length;
    }
    if (upright) [x, w] = [x + depth, w - depth];
    else [y, h] = [y + depth, h - depth];
    next += strip.length;
  }
  return blocks;
}

/** 0 (lightest) to 3: how close a value is to the biggest one. */
export function shadeOf(value: number, biggest: number): 0 | 1 | 2 | 3 {
  if (biggest <= 0) return 0;
  return Math.min(3, Math.floor((value / biggest) * 4)) as 0 | 1 | 2 | 3;
}

/** The part's companies that are in the count, the strongest first. */
export function companiesBehind(
  companies: readonly ExploreCompany[],
  part: ExplorePart,
  metric: MapMetric,
  since: number,
): ExploreCompany[] {
  const weight = (c: ExploreCompany) => {
    if (metric === "new") return c.foundedYear && c.foundedYear >= since ? c.foundedYear : 0;
    return metric === "rounds" ? c.fundingRounds12m : c.hiringPosts90d;
  };
  return companies
    .filter((c) => c.subIndustry === part.name && weight(c) > 0)
    .sort((a, b) => weight(b) - weight(a) || a.name.localeCompare(b.name));
}

/** How many company names fit in a block of this size. */
export function namesThatFit({ width, height }: Block): number {
  const share = (width * height) / 10_000;
  if (share >= 0.35) return 5;
  if (share >= 0.2) return 3;
  return share >= 0.12 ? 2 : 1;
}

export interface CountChange {
  label: string;
  now: number;
  before: number;
}

/** The whole market's counts that moved; one that is not known in both is left out. */
export function countChanges(current: ExploreCount, previous: ExploreCount): CountChange[] {
  const rows: [string, number | null, number | null][] = [
    ["Companies", current.companies, previous.companies],
    ["New companies", current.newCompanies, previous.newCompanies],
    ["Funding rounds", current.rounds12m, previous.rounds12m],
    ["Hiring posts", current.hiring90d, previous.hiring90d],
  ];
  return rows.flatMap(([label, now, before]) =>
    now === null || before === null || now === before ? [] : [{ label, now, before }],
  );
}
