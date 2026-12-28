import type { ExploreCompany } from "@/lib/data/explore";
import { toCsv } from "@/lib/csv";

import {
  chargeLabel,
  countryLabel,
  foundedLabel,
  fundingLine,
  teamSizeLabel,
} from "./company-facts";

/** The views, filters and order of the market's companies table. A company whose
 * fact is not known never passes a filter on that fact, and sorts last. */

export type CompanyView = "watch" | "new" | "raised" | "all";
export type TeamFilter = "any" | "small" | "medium" | "large";
export type CompanySort = "newest" | "team" | "part";

export const ANY_PART = "";

export const TEAM_FILTERS: { id: TeamFilter; label: string }[] = [
  { id: "any", label: "Any size" },
  { id: "small", label: "Under 50 people" },
  { id: "medium", label: "50 to 500 people" },
  { id: "large", label: "More than 500" },
];

export const COMPANY_SORTS: { id: CompanySort; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "team", label: "Biggest team first" },
  { id: "part", label: "By part" },
];

export interface CompanyFilters {
  view: CompanyView;
  part: string;
  team: TeamFilter;
  query: string;
}

export const NO_FILTERS: CompanyFilters = { view: "all", part: ANY_PART, team: "any", query: "" };

/** Null while the saved list is loading or could not be read. */
export type IsWatched = ((company: ExploreCompany) => boolean) | null;

interface Known {
  /** The current year, for "New this year". */
  year: number;
  isWatched: IsWatched;
}

function inView(c: ExploreCompany, view: CompanyView, { year, isWatched }: Known): boolean {
  if (view === "watch") return isWatched?.(c) ?? false;
  if (view === "new") return c.foundedYear === year;
  if (view === "raised") return c.latestFunding !== null && c.latestFunding !== undefined;
  return true;
}

function inTeam(size: number | null, filter: TeamFilter): boolean {
  if (filter === "any") return true;
  if (!size) return false;
  if (filter === "small") return size < 50;
  if (filter === "medium") return size <= 500 && size >= 50;
  return size > 500;
}

export function viewCounts(
  companies: readonly ExploreCompany[],
  known: Known,
): Record<CompanyView, number | undefined> {
  const count = (view: CompanyView) => companies.filter((c) => inView(c, view, known)).length;
  return {
    watch: known.isWatched ? count("watch") : undefined,
    new: count("new"),
    raised: count("raised"),
    all: count("all"),
  };
}

export function filterCompanies(
  companies: readonly ExploreCompany[],
  { view, part, team, query }: CompanyFilters,
  known: Known,
): ExploreCompany[] {
  const needle = query.trim().toLowerCase();
  return companies.filter(
    (c) =>
      inView(c, view, known) &&
      (part === ANY_PART || c.subIndustry === part) &&
      inTeam(c.teamSize, team) &&
      (!needle ||
        [c.name, c.key, c.country, c.oneLine].some((text) => text?.toLowerCase().includes(needle))),
  );
}

export function sortCompanies(
  companies: readonly ExploreCompany[],
  sort: CompanySort,
): ExploreCompany[] {
  const byName = (a: ExploreCompany, b: ExploreCompany) => a.name.localeCompare(b.name);
  const mostFirst = (a: number | null, b: number | null) => (b ?? 0) - (a ?? 0);
  return [...companies].sort((a, b) => {
    if (sort === "newest") return mostFirst(a.foundedYear, b.foundedYear) || byName(a, b);
    if (sort === "team") return mostFirst(a.teamSize, b.teamSize) || byName(a, b);
    if (a.subIndustry === b.subIndustry) return byName(a, b);
    if (!a.subIndustry) return 1;
    if (!b.subIndustry) return -1;
    return a.subIndustry.localeCompare(b.subIndustry);
  });
}

/** The parts these companies are in, the biggest first. */
export function partsOf(companies: readonly ExploreCompany[]): string[] {
  const sizes = new Map<string, number>();
  for (const { subIndustry } of companies) {
    if (subIndustry) sizes.set(subIndustry, (sizes.get(subIndustry) ?? 0) + 1);
  }
  return [...sizes].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name);
}

const CSV_COLUMNS = [
  "Company",
  "Website",
  "Part",
  "What it does",
  "Since",
  "Team",
  "Country",
  "Money",
  "How they charge",
  "Software roles, 90 days",
  "Funding rounds, 12 months",
  "Hiring posts, 90 days",
  "Watching",
];

export function companiesCsv(companies: readonly ExploreCompany[], isWatched: IsWatched): string {
  return toCsv([
    CSV_COLUMNS,
    ...companies.map((c) => [
      c.name,
      c.key,
      c.subIndustry,
      c.oneLine,
      foundedLabel(c.foundedYear),
      teamSizeLabel(c.teamSize),
      countryLabel(c.country),
      fundingLine(c.latestFunding),
      chargeLabel(c.charge),
      String(c.softwareRoles90d),
      String(c.fundingRounds12m),
      String(c.hiringPosts90d),
      isWatched && (isWatched(c) ? "Yes" : "No"),
    ]),
  ]);
}
