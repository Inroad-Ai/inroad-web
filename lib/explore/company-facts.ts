/** How the company facts from sourcing are shown on the Explore screens.
 *
 * The rule that matters: a fact sourcing did not find is null, and the screens
 * show null as a dash, never as 0 or "none". "We did not find it" is not "it is
 * zero": most companies publish no team size or founding year, and showing 0
 * would read as a fact we do not have. Every helper here returns null when the
 * value is missing, so a caller never has to guess. */

import type { ApiCompanyCard } from "@/lib/api-client/explore";
import { formatAmountUsd, formatDay, formatMonth } from "@/lib/format";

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

/** When the numbers were last counted, for the "counted again" note under a
 * table. `readOn` is a day-precise ISO date ("2026-12-18"), compared in UTC so
 * the reader's time zone never shifts the day. */
export function countedLabel(readOn: string, now: Date = new Date()): string {
  const today = now.toISOString().slice(0, 10);
  return readOn.slice(0, 10) === today ? "Counted again today" : `Counted ${formatDay(readOn)}`;
}
