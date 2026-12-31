/** How well a company fits and how it does on the founder's checks, for showing and
 * filtering. The API works both out by rules; nothing is rated here. */

import type { FounderCustomer } from "@/lib/api-client/client";
import type { FounderCheck } from "@/lib/api-client/founder-fit";

export type FitRating = "strong" | "good" | "partial";
export type CheckAnswer = "pass" | "fail" | "unknown";

export const FIT_RATINGS: FitRating[] = ["strong", "good", "partial"];

export const FIT_LABEL: Record<FitRating, string> = {
  strong: "Best match",
  good: "Good match",
  partial: "Possible match",
};

export const ANSWER_LABEL: Record<CheckAnswer, string> = {
  pass: "Yes",
  fail: "No",
  unknown: "Not sure",
};

type Rated = Pick<FounderCustomer, "fit" | "checks">;

/** A company still being read has no rating yet. */
export const ratingOf = (customer: Rated & { checking?: boolean }): FitRating | null =>
  customer.checking ? null : (customer.fit?.rating ?? null);

/** "Fits all 3 of your rules", "Fits 2 of your 3 rules, 1 we could not tell". Empty when there
 * are no rules, or none of them could be answered. */
export function rulesLine(customer: Rated): string {
  const checks = customer.checks ?? [];
  const passed = checks.filter((check) => check.result === "pass").length;
  const unknown = checks.filter((check) => check.result === "unknown").length;
  if (!checks.length || unknown === checks.length) return "";
  if (checks.length === 1) return passed ? "Fits your rule" : "Does not fit your rule";
  if (passed === checks.length) return `Fits all ${passed} of your rules`;
  const head = `Fits ${passed} of your ${checks.length} rules`;
  return unknown ? `${head}, ${unknown} we could not tell` : head;
}

export const failsACheck = (customer: Rated): boolean =>
  (customer.checks ?? []).some((check) => check.result === "fail");

export const IMPORTANCE_WORDS = ["A little", "Some", "Important", "Very important"];

export const importanceWords = (value: number): string => IMPORTANCE_WORDS[value - 1] ?? "Some";

export const MAX_CHECKS = 5;

export const KIND_HELP: Record<FounderCheck["kind"], string> = {
  signals: "Passes when the words we read show one of your buying signals.",
  recent: "Passes when something they said is dated in the last six months.",
  tools: "Passes when they name a tool your product works with.",
  person: "Passes when we found a named person.",
  reachable: "Passes with a checked email, a contact page or a phone number.",
  mentions: "Passes when the words we read include one of yours.",
  avoid: "Fails when the words we read include one of yours.",
};

/** Words typed with commas, without blanks or repeats, within the API's limits. */
export function wordsFrom(text: string): string[] {
  const words = text
    .split(",")
    .map((word) => word.trim())
    .filter((word) => word.length >= 2)
    .map((word) => word.slice(0, 60));
  return [...new Set(words)].slice(0, 10);
}

/** A check the founder wrote: a label and the words to look for. */
export function ownCheck(
  checks: FounderCheck[],
  label: string,
  words: string[],
  kind: "mentions" | "avoid",
): FounderCheck {
  const taken = new Set(checks.map((check) => check.id));
  let number = 1;
  while (taken.has(`own-${number}`)) number += 1;
  return { id: `own-${number}`, label: label.trim().slice(0, 80), kind, words, importance: 3 };
}
