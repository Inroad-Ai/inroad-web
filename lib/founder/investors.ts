import type { FounderRun } from "@/lib/api-client/client";

export type FounderInvestor = NonNullable<FounderRun["investors"]>[number];
export type InvestorBacking = FounderInvestor["backs"][number];

/** "https://www.techcrunch.com/2026/..." gives "techcrunch.com"; a bad link gives null. */
export function sourceHost(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Where a backing was read, in words for the founder. */
export function sourceLabel(backing: InvestorBacking): string {
  if (backing.source === "portfolio") return "Their portfolio page";
  const host = sourceHost(backing.url);
  return host ? `News on ${host}` : "Funding news";
}

/** "Firecrawl", "Firecrawl and Oxylabs", "Firecrawl, Oxylabs and 2 more". */
export function backsLine(investor: FounderInvestor, shown = 2): string {
  const names = investor.backs.map((backing) => backing.competitor);
  if (names.length <= shown) {
    return names.length === 2 ? `${names[0]} and ${names[1]}` : (names[0] ?? "");
  }
  return `${names.slice(0, shown).join(", ")} and ${names.length - shown} more`;
}

/** Counts for the summary: investors, competitors with a known investor, and investors that
 * back more than one competitor. */
export function investorStats(investors: FounderInvestor[]): {
  investors: number;
  competitors: number;
  shared: number;
} {
  const competitors = new Set(investors.flatMap((i) => i.backs.map((b) => b.competitor)));
  return {
    investors: investors.length,
    competitors: competitors.size,
    shared: investors.filter((i) => i.backs.length > 1).length,
  };
}
