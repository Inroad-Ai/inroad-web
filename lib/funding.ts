import type { Company } from "@/lib/types";

export interface Funding {
  label: string;
  /** "Mar 2026", when the round has a usable announcement date. */
  month: string | null;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-03-14" or "2026-03" to "Mar 2026"; anything else to null. */
export function announcedMonth(value: string | null | undefined): string | null {
  const match = /^(\d{4})-(\d{2})/.exec(value ?? "");
  if (!match) return null;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : null;
}

/** The tracked round wins; the site-stated figure fills in; else null. */
export function companyFunding(
  company: Pick<Company, "funding_round" | "profile">,
): Funding | null {
  const round = company.funding_round?.label.trim();
  if (round) return { label: round, month: announcedMonth(company.funding_round?.announced_on) };
  const stated = company.profile?.funding?.trim();
  return stated ? { label: stated, month: null } : null;
}
