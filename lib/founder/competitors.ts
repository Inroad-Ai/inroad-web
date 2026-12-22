import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

export type FounderCompetitor = NonNullable<FounderRun["competitors"]>[number];

export interface CompetitorUse {
  competitor: FounderCompetitor;
  /** The competitor's own customer page the company was listed on. */
  proofUrl: string;
  quote: string;
}

/** "https://www.Firecrawl.dev/customers" gives "firecrawl.dev". */
function hostOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** The competitors whose own customer page lists this company. Only a customer found
 * through a competitor's customers, with a proof on that exact host, counts. */
export function usesCompetitors(
  customer: FounderCustomer,
  competitors: FounderCompetitor[],
): CompetitorUse[] {
  if (!(customer.found_by ?? []).includes("competitor_customers")) return [];
  const uses: CompetitorUse[] = [];
  for (const competitor of competitors) {
    const host = hostOf(competitor.website);
    if (!host) continue;
    for (const proof of customer.proof) {
      if (hostOf(proof.url) === host) {
        uses.push({ competitor, proofUrl: proof.url, quote: proof.quote });
      }
    }
  }
  return uses;
}

/** The customers that a competitor's own page lists, in the order given. */
export function customersOf(
  competitor: FounderCompetitor,
  customers: FounderCustomer[],
): FounderCustomer[] {
  return customers.filter((customer) =>
    usesCompetitors(customer, [competitor]).some((use) => use.competitor === competitor),
  );
}
