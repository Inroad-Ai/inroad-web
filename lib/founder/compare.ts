/** Competitors side by side: the ones whose own pages list most of your companies. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { customersOf } from "./competitors";

export interface ComparedCompetitor {
  name: string;
  website: string;
  about: string;
  theirs: FounderCustomer[];
  funders: string[];
}

export function compareCompetitors(
  run: Pick<FounderRun, "competitors" | "customers" | "investors">,
  most = 3,
): ComparedCompetitor[] {
  return (run.competitors ?? [])
    .map((competitor) => ({
      name: competitor.name,
      website: competitor.website,
      about: competitor.about ?? "",
      theirs: customersOf(competitor, run.customers ?? []),
      funders: (run.investors ?? [])
        .filter((investor) => investor.backs.some((b) => b.competitor === competitor.name))
        .map((investor) => investor.name),
    }))
    .sort((a, b) => b.theirs.length - a.theirs.length)
    .slice(0, most);
}
