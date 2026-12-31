/** What the Reports page says about the numbers. */

import type { FounderReport } from "./reports-api";

const people = (count: number) => (count === 1 ? "person" : "people");

export function reportHeadline({ totals }: FounderReport): string {
  if (!totals.written) return "You have not written to anyone yet";
  return `${totals.answered} of ${totals.written} ${people(totals.written)} answered`;
}

/** The row of numbers at the top, in the order things happen. */
export function reportNumbers({ totals }: FounderReport): { value: number; label: string }[] {
  if (!totals.found) return [];
  return [
    { value: totals.found, label: "Companies found" },
    { value: totals.written, label: "Written to" },
    { value: totals.answered, label: "Answered" },
    { value: totals.calls, label: "Calls" },
    { value: totals.won, label: "Customers won" },
  ];
}

/** The kind of customer that answers best, when there is something to compare it with. */
export function bestKind(report: FounderReport): string | null {
  const [first] = report.by_kind;
  return first && first.answered > 0 && report.by_kind.length > 1 ? first.label : null;
}

/** Fewer emails than this say nothing about whether a reason works. */
const ENOUGH_WRITTEN = 2;

/** The reason that gets the best share of answers, when there is another to compare it with. */
export function bestReason(report: FounderReport): string | null {
  const reasons = report.by_reason ?? [];
  if (reasons.length < 2) return null;
  const best = reasons.find((item) => item.answered > 0 && item.written >= ENOUGH_WRITTEN);
  return best ? best.label : null;
}

/** Buying signals are typed by the founder, so they can start in lower case. */
export const reasonLabel = (label: string) => label.charAt(0).toUpperCase() + label.slice(1);

export function reportAdvice(report: FounderReport): string {
  const reason = bestReason(report);
  if (reason) return `Emails about "${reasonLabel(reason)}" work best. Write those first.`;
  const best = bestKind(report);
  if (best) return `${best} answer most often. Write to those first.`;
  if (!report.totals.written) return "Send your first email and the numbers start here.";
  if (!report.totals.answered) return "No answers yet. Most take a few days.";
  return "Keep writing. The picture gets clearer with more answers.";
}

export const rateText = (rate: number | null) =>
  rate === null ? "No reply rate yet" : `Reply rate ${Math.round(rate * 100)}%`;

export const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/** The middle answer time, rounded up. */
export function usualDays(report: FounderReport): number | null {
  const sorted = report.answer_times.map((item) => item.days).sort((a, b) => a - b);
  return sorted.length >= 2 ? sorted[Math.floor(sorted.length / 2)]! : null;
}

export interface Advice {
  icon: string;
  title: string;
  detail: string;
  action: string;
  href: string;
}

export function nextSteps(report: FounderReport): Advice[] {
  const steps: Advice[] = [];
  if (report.next_to_send) {
    steps.push({
      icon: "mail",
      title: `Write to ${report.next_to_send} first`,
      detail: `${report.drafts_waiting} written ${report.drafts_waiting === 1 ? "email waits" : "emails wait"} for you`,
      action: "Read the email",
      href: "/messages",
    });
  }
  const best = report.by_kind[0];
  if (best?.answered) {
    steps.push({
      icon: "building",
      title: `Look for more like ${best.label}`,
      detail: `${best.answered} of ${best.written} answered`,
      action: "See companies",
      href: "/companies",
    });
  }
  const usual = usualDays(report);
  if (usual !== null) {
    steps.push({
      icon: "clock",
      title: `Give them ${days(Math.max(usual, 1))}`,
      detail: "That is the usual time to answer",
      action: "See your emails",
      href: "/messages",
    });
  }
  return steps;
}

const LEFT_OUT: Record<string, string> = {
  too_big: "Too big",
  chain: "A chain",
  agency: "An agency",
  competitor: "A competitor",
  government: "Government",
  already_customer: "Already a customer",
  wrong_kind: "Wrong kind of company",
  wrong_place: "Where you do not sell",
  other: "Something else",
};

export const leftOutLabel = (reason: string) => LEFT_OUT[reason] ?? "Something else";

/** A bar's length against the longest, in percent. */
export const share = (value: number, most: number) =>
  most > 0 ? Math.round((value / most) * 100) : 0;
