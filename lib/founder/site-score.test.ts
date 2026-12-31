import { describe, expect, it } from "vitest";

import type { SiteAnswer } from "./site-report";
import { fixesText, scoreOf, siteFindings, verdict, type SiteFinding } from "./site-score";

const finding = (id: string, impact: SiteFinding["impact"], passed: boolean): SiteFinding => ({
  id,
  area: "speed",
  impact,
  label: `Check ${id}`,
  passed,
  seen: "Seen",
  fix: "Fix it",
  pages: [],
});

const price: SiteAnswer = {
  id: "price",
  title: "Show a price",
  why: "Why",
  value: null,
  url: null,
};

describe("the website score", () => {
  it("counts a check that matters more for more", () => {
    const score = scoreOf([finding("a", "high", true), finding("b", "low", false)]);
    expect(score).toEqual({ points: 75, passed: 1, total: 2 });
    expect(scoreOf([])).toEqual({ points: 0, passed: 0, total: 0 });
  });

  it("puts what matters most first and leaves out checks that never ran", () => {
    const check = {
      status: "done" as const,
      findings: [finding("a", "low", false), finding("b", "high", true)],
    };
    expect(siteFindings([price], check).map((each) => each.id)).toEqual(["answer_price", "b", "a"]);
    expect(siteFindings([price], { ...check, status: "unreachable" })).toHaveLength(1);
    expect(siteFindings([price], null)).toHaveLength(1);
  });

  it("says what the score means", () => {
    expect(verdict({ points: 90, passed: 1, total: 1 }, 0)).toBe("Strong site, ready for buyers");
    expect(verdict({ points: 70, passed: 1, total: 1 }, 1)).toBe("Good base, 1 thing to fix first");
  });

  it("writes the fixes out for a developer", () => {
    const text = fixesText("acme.test", [finding("a", "high", false), finding("b", "low", true)]);
    expect(text).toContain("1. Check a (fix first)");
    expect(text).not.toContain("Check b");
  });
});
