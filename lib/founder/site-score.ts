/** The website report's checks in one list: what a buyer's four questions found, and what was
 * measured by opening the site. The score counts only checks that ran. */

import type { SiteCheck } from "./reports-api";
import type { SiteAnswer } from "./site-report";

export type SiteFinding = NonNullable<SiteCheck["findings"]>[number];
export type SiteArea = SiteFinding["area"];
export type Impact = SiteFinding["impact"];

export const AREAS: SiteArea[] = ["buy", "found", "speed", "safe"];

export const AREA: Record<SiteArea, { label: string; about: string; icon: string }> = {
  buy: { label: "Ready to buy", about: "Can a buyer decide and act?", icon: "target" },
  found: { label: "Easy to find", about: "Google and AI assistants", icon: "search" },
  speed: { label: "Fast", about: "How soon it opens", icon: "clock" },
  safe: { label: "Safe", about: "How it protects visitors", icon: "lock" },
};

export const IMPACT_LABEL: Record<Impact, string> = {
  high: "Fix first",
  medium: "Worth doing",
  low: "Small gain",
};

const WEIGHT: Record<Impact, number> = { high: 3, medium: 2, low: 1 };

const fromAnswer = (answer: SiteAnswer): SiteFinding => ({
  id: `answer_${answer.id}`,
  area: "buy",
  impact: answer.id === "customer" ? "medium" : "high",
  label: answer.title,
  passed: Boolean(answer.value),
  seen: answer.value ?? "We did not find this on the pages we read.",
  fix: `${answer.title}. ${answer.why}`,
  pages: [],
});

/** Everything checked, the ones that matter most first. */
export function siteFindings(answers: SiteAnswer[], check: SiteCheck | null): SiteFinding[] {
  return [
    ...answers.map(fromAnswer),
    ...(check?.status === "done" ? (check.findings ?? []) : []),
  ].sort((a, b) => WEIGHT[b.impact] - WEIGHT[a.impact]);
}

export interface Score {
  /** 0 to 100, with a check that matters more counting for more. */
  points: number;
  passed: number;
  total: number;
}

export function scoreOf(findings: SiteFinding[]): Score {
  const weight = (each: SiteFinding[]) => each.reduce((sum, one) => sum + WEIGHT[one.impact], 0);
  const passed = findings.filter((finding) => finding.passed);
  return {
    points: findings.length ? Math.round((weight(passed) / weight(findings)) * 100) : 0,
    passed: passed.length,
    total: findings.length,
  };
}

/** What the score means, said plainly. */
export function verdict({ points }: Score, fixFirst: number): string {
  const fixes = `${fixFirst} ${fixFirst === 1 ? "thing" : "things"} to fix first`;
  if (points >= 85) return fixFirst ? `Strong site, ${fixes}` : "Strong site, ready for buyers";
  if (points >= 60) return fixFirst ? `Good base, ${fixes}` : "Good base, some gains left";
  return fixFirst ? `Buyers may leave early: ${fixes}` : "Buyers may leave early";
}

/** The fixes as text, to hand to whoever builds the site. */
export function fixesText(site: string, findings: SiteFinding[]): string {
  const fixes = findings.filter((finding) => !finding.passed);
  return [
    `Website fixes for ${site}`,
    ...fixes.map(
      (fix, index) =>
        `${index + 1}. ${fix.label} (${IMPACT_LABEL[fix.impact].toLowerCase()})\n   Now: ${fix.seen}\n   Do: ${fix.fix}${
          fix.pages?.length ? `\n   Pages: ${fix.pages.join(", ")}` : ""
        }`,
    ),
  ].join("\n\n");
}
