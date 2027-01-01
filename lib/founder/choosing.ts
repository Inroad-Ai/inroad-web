/** What changing the founder's checks would do to their companies, in words. */

import type { ChecksPreview, FounderCheck } from "@/lib/api-client/founder-fit";

import { FIT_LABEL, FIT_RATINGS, importanceWords, type FitRating } from "./fit";

export type PreviewCompany = ChecksPreview["companies"][number];
export type CheckTally = NonNullable<ChecksPreview["checks"]>[number];

const LEVEL: Record<FitRating, number> = { strong: 3, good: 2, partial: 1, unclear: 0 };

export type Way = "up" | "down" | "same";

export function wayOf({ before, after }: Pick<PreviewCompany, "before" | "after">): Way {
  if (LEVEL[after] === LEVEL[before]) return "same";
  return LEVEL[after] > LEVEL[before] ? "up" : "down";
}

/** The match it gets, and the one it had when that differs. */
export function matchWords(company: Pick<PreviewCompany, "before" | "after">): string {
  const now = FIT_LABEL[company.after];
  return wayOf(company) === "same" ? now : `${now}, was ${FIT_LABEL[company.before].toLowerCase()}`;
}

/** "3 companies move up and 1 moves down." */
export function changesLine(companies: PreviewCompany[]): string {
  if (!companies.length) return "You have no companies yet.";
  const up = companies.filter((company) => wayOf(company) === "up").length;
  const down = companies.filter((company) => wayOf(company) === "down").length;
  if (!up && !down) return "No company changes its match.";
  const part = (count: number, way: string) =>
    `${count} ${count === 1 ? "company moves" : "companies move"} ${way}`;
  if (!up) return `${part(down, "down")}.`;
  if (!down) return `${part(up, "up")}.`;
  return `${part(up, "up")} and ${down} ${down === 1 ? "moves" : "move"} down.`;
}

/** Best matches first. While rules are being tried, the ones that change come before the rest. */
export function inMatchOrder(companies: PreviewCompany[], trying: boolean): PreviewCompany[] {
  const still = (company: PreviewCompany) => (trying && wayOf(company) === "same" ? 1 : 0);
  return [...companies].sort(
    (a, b) => still(a) - still(b) || LEVEL[b.after] - LEVEL[a.after] || a.rank - b.rank,
  );
}

/** How many companies have each match, now and with these checks. */
export function matchCounts(companies: PreviewCompany[]) {
  return FIT_RATINGS.map((rating) => ({
    rating,
    label: FIT_LABEL[rating],
    before: companies.filter((company) => company.before === rating).length,
    after: companies.filter((company) => company.after === rating).length,
  }));
}

/** "14 yes, 2 no, 5 to check yourself" */
export function tallyWords(tally: CheckTally | undefined): string {
  if (!tally) return "";
  const { passes = 0, fails = 0, unknown = 0 } = tally;
  if (!passes && !fails && !unknown) return "";
  return [
    `${passes} yes`,
    fails ? `${fails} no` : "",
    unknown ? `${unknown} to check yourself` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

const plain = (check: FounderCheck) => [
  check.id,
  check.label,
  check.kind,
  importanceWords(check.importance ?? 3),
  check.words ?? [],
];

/** The same checks in the same order, whatever way each is written. */
export const sameChecks = (a: FounderCheck[], b: FounderCheck[]): boolean =>
  JSON.stringify(a.map(plain)) === JSON.stringify(b.map(plain));
