/** Search and filters for the Competitors and Investors pages. */

import type { FounderCustomer } from "@/lib/api-client/client";

import type { FounderCompetitor } from "./competitors";
import type { FounderInvestor } from "./investors";

const has = (query: string, words: (string | null | undefined)[]): boolean =>
  words.join(" ").toLowerCase().includes(query.trim().toLowerCase());

const sorted = (values: (string | null | undefined)[]): string[] =>
  [...new Set(values.flatMap((value) => value ?? []))].sort();

export interface CompetitorRow {
  competitor: FounderCompetitor;
  /** The founder's companies that already use them. */
  theirs: FounderCustomer[];
  /** Who funded them. */
  funders: string[];
}

export interface CompetitorFilters {
  query: string;
  /** "used": some of your companies use them. "funded": an investor is known. */
  show: "all" | "used" | "funded";
  place: string;
}

export const NO_COMPETITOR_FILTERS: CompetitorFilters = { query: "", show: "all", place: "all" };

export const competitorPlaces = (rows: CompetitorRow[]): string[] =>
  sorted(rows.map((row) => row.competitor.facts?.place));

export function filterCompetitors(
  rows: CompetitorRow[],
  filters: CompetitorFilters,
): CompetitorRow[] {
  return rows.filter(({ competitor, theirs, funders }) => {
    const { facts } = competitor;
    return (
      (filters.show !== "used" || theirs.length > 0) &&
      (filters.show !== "funded" || funders.length > 0) &&
      (filters.place === "all" || facts?.place === filters.place) &&
      has(filters.query, [
        competitor.name,
        competitor.website,
        competitor.about ?? facts?.about,
        facts?.industry,
        facts?.place,
        ...funders,
      ])
    );
  });
}

export interface InvestorFilters {
  query: string;
  kind: "all" | FounderInvestor["kind"];
  /** The competitor they back, "all", or `SEVERAL` for the ones behind more than one. */
  backs: string;
}

export const SEVERAL = "::several";

export const NO_INVESTOR_FILTERS: InvestorFilters = {
  query: "",
  kind: "all",
  backs: "all",
};

export const backedCompetitors = (investors: FounderInvestor[]): string[] =>
  sorted(investors.flatMap((investor) => investor.backs.map((backing) => backing.competitor)));

export function filterInvestors(
  investors: FounderInvestor[],
  filters: InvestorFilters,
): FounderInvestor[] {
  return investors.filter(
    (investor) =>
      (filters.kind === "all" || investor.kind === filters.kind) &&
      (filters.backs === "all" ||
        (filters.backs === SEVERAL
          ? investor.backs.length > 1
          : investor.backs.some((backing) => backing.competitor === filters.backs))) &&
      has(filters.query, [
        investor.name,
        ...investor.backs.flatMap((backing) => [backing.competitor, backing.round, backing.quote]),
      ]),
  );
}
