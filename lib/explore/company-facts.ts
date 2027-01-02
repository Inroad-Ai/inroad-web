/** How the company facts from sourcing are shown on the Explore screens.
 *
 * The rule that matters: a fact sourcing did not find is null, and the screens
 * show null as a dash, never as 0 or "none". "We did not find it" is not "it is
 * zero": most companies publish no team size or founding year, and showing 0
 * would read as a fact we do not have. Every helper here returns null when the
 * value is missing, so a caller never has to guess. */

import type { ApiCompanyCard } from "@/lib/api-client/explore";
import type { ExploreCompany } from "@/lib/data/explore";
import { formatAmountUsd, formatDay, formatMonth } from "@/lib/format";

import { counted } from "./lists";

/** A founding year, or null when there is none or it is not a real year. */
export function foundedLabel(year: number | null | undefined): string | null {
  return year && year > 1800 && year <= 2100 ? String(year) : null;
}

/** An exact team size with thousands separators, or null when not known. */
export function teamSizeLabel(size: number | null | undefined): string | null {
  return size && size > 0 ? size.toLocaleString("en-US") : null;
}

/** The country as sourcing stored it, trimmed, or null when not known. */
export function countryLabel(country: string | null | undefined): string | null {
  return country?.trim() || null;
}

/** How a company charges, in its own words, or null when none was found. */
export function chargeLabel(charge: string | null | undefined): string | null {
  return charge?.trim() || null;
}

export interface FundingSummary {
  /** "$2M", or null when the amount was not disclosed. */
  amount: string | null;
  /** "Seed", "Series A", or null when the stage was not named. */
  stage: string | null;
  /** The month it was announced, e.g. "July 2026". */
  when: string;
  /** Sourcing saw no earlier round: this is the company's first. */
  isFirst: boolean;
}

/** The latest funding round, ready to show, or null when there is none. */
export function fundingSummary(funding: ApiCompanyCard["latest_funding"]): FundingSummary | null {
  if (!funding) return null;
  return {
    amount: formatAmountUsd(funding.amount_usd),
    stage: funding.stage?.trim() || null,
    when: formatMonth(funding.announced_on),
    isFirst: funding.is_first,
  };
}

/** One short line for the latest round: "$2M Seed, July 2026", honest about
 * the parts that are missing. Null when there is no round. */
export function fundingLine(funding: ApiCompanyCard["latest_funding"]): string | null {
  const summary = fundingSummary(funding);
  if (!summary) return null;
  const head = [summary.amount, summary.stage].filter(Boolean).join(" ");
  return head ? `${head}, ${summary.when}` : `Raised ${summary.when}`;
}

/** The Money column: "Raised in May" this year, "Raised in 2024" before it, and
 * "First money" when sourcing saw no earlier round. Null when there is no round. */
export function moneyLabel(funding: ApiCompanyCard["latest_funding"], year: number): string | null {
  if (!funding) return null;
  const [month, raisedIn] = formatMonth(funding.announced_on).split(" ");
  const when = raisedIn === String(year) ? month : raisedIn;
  return `${funding.is_first ? "First money" : "Raised"} in ${when}`;
}

/** "320 people", or null when not known. */
export function peopleLabel(size: number | null | undefined): string | null {
  const count = teamSizeLabel(size);
  return count && `${count} ${size === 1 ? "person" : "people"}`;
}

/** The newest thing a company did, for the corner of its card and the line under it. A round
 * older than a year is still a fact, but no longer news. */
export function companyNews(
  company: Pick<ExploreCompany, "latestFunding" | "fundingRounds12m" | "hiringPosts90d">,
): { badge: string | null; line: string | null } {
  const round = fundingSummary(company.latestFunding);
  const raised = round
    ? `${["Raised", round.amount, round.stage].filter(Boolean).join(" ")} in ${round.when}`
    : null;
  if (raised && company.fundingRounds12m > 0) return { badge: "Raised money", line: raised };
  if (company.hiringPosts90d > 0) {
    const posts = counted(company.hiringPosts90d, "hiring post", "hiring posts");
    return { badge: "Hiring", line: `${posts} in 90 days` };
  }
  return { badge: null, line: raised };
}

const SOURCE_NAMES: Record<string, string> = {
  yc: "Y Combinator",
  betalist: "BetaList",
  github_org: "GitHub",
  sec_edgar: "SEC filings",
  uk_companies_house: "UK Companies House",
  company_site: "Their website",
};

/** A source as people know it: "yc" is "Y Combinator". A code with no name here
 * still reads as words. */
export function sourceName(code: string): string {
  const words = code.replace(/[_-]+/g, " ").trim();
  return SOURCE_NAMES[code] ?? words.charAt(0).toUpperCase() + words.slice(1);
}

/** When the numbers were last counted, for the "counted again" note under a
 * table. `readOn` is a day-precise ISO date ("2026-12-18"), compared in UTC so
 * the reader's time zone never shifts the day. */
export function countedLabel(readOn: string, now: Date = new Date()): string {
  const today = now.toISOString().slice(0, 10);
  return readOn.slice(0, 10) === today ? "Counted again today" : `Counted ${formatDay(readOn)}`;
}
