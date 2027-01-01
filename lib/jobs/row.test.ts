import { describe, expect, it } from "vitest";

import { fitReasons, isEarlyScore, payLine, scoreTone, whereLine, whyItFits } from "./row";

describe("whereLine", () => {
  it("names the place and how the job is done", () => {
    expect(whereLine({ match_facts: { place: "Berlin, Germany", workplace: "hybrid" } })).toBe(
      "Berlin, Germany. Hybrid",
    );
    expect(whereLine({ match_facts: { place: "Remote", workplace: "remote" } })).toBe("Remote");
    expect(whereLine({ match_facts: { workplace: "onsite" } })).toBe("On site");
  });

  it("is null when the posting does not say", () => {
    expect(whereLine({ match_facts: null })).toBeNull();
    expect(whereLine({ match_facts: {} })).toBeNull();
  });
});

describe("payLine", () => {
  it("says the pay and the days in the office", () => {
    const facts = { salary: "From £32,000", office_days: "3 days a week in the office" };
    expect(payLine({ match_facts: facts })).toBe("From £32,000 · 3 days a week in the office");
    expect(payLine({ match_facts: { salary: "£40,000" } })).toBe("£40,000");
  });

  it("is null when the posting says neither", () => {
    expect(payLine({ match_facts: {} })).toBeNull();
    expect(payLine({ match_facts: null })).toBeNull();
  });
});

describe("a job in another city", () => {
  const row = {
    fit_reasons: ["Based in Coventry", "Matches your target Data Analyst"],
    match_facts: { gap: "In Coventry, not Manchester" },
  };

  it("never gives that city as a reason, and keeps it as the thing to know", () => {
    expect(fitReasons(row)).toEqual(["Matches your target Data Analyst"]);
    expect(whyItFits(row).reasons.map(({ text }) => text)).toEqual([
      "Matches your target Data Analyst",
    ]);
    expect(whyItFits(row).gap).toBe("In Coventry, not Manchester");
  });

  it("keeps a place that is the person's own", () => {
    expect(fitReasons({ fit_reasons: ["Based in Manchester"], match_facts: null })).toEqual([
      "Based in Manchester",
    ]);
  });
});

describe("isEarlyScore", () => {
  const now = Date.parse("2026-12-31T12:00:00Z");
  const fresh = { fit_score: 70, created_at: "2026-12-31T11:58:00Z" };

  it("is early while the search that found the job runs", () => {
    expect(isEarlyScore(fresh, true, now)).toBe(true);
    expect(isEarlyScore(fresh, false, now)).toBe(false);
  });

  it("is not early for a job saved before, or one with no score", () => {
    expect(isEarlyScore({ ...fresh, created_at: "2026-12-30T11:58:00Z" }, true, now)).toBe(false);
    expect(isEarlyScore({ ...fresh, fit_score: null }, true, now)).toBe(false);
  });
});

describe("scoreTone", () => {
  it("colours a score only once it is settled", () => {
    expect([86, 74, 50].map((score) => scoreTone(score, false))).toEqual([
      "success",
      "teal",
      "neutral",
    ]);
    expect(scoreTone(86, true)).toBe("neutral");
  });
});

describe("fitReasons", () => {
  const reasons = (fit_reasons: string[] | null) => fitReasons({ fit_reasons, match_facts: null });

  it("keeps two reasons about the person and leaves proof out", () => {
    expect(
      reasons([
        "Open role on their own job board, seen 2026-12-28",
        "Matches your target Backend Engineer",
        "It names 2 of yours",
        "Senior level, fits your 4 years",
      ]),
    ).toEqual(["Matches your target Backend Engineer", "It names 2 of your skills"]);
    expect(reasons(null)).toEqual([]);
  });

  it("says a level in words that stand alone", () => {
    expect(reasons(["Mid level, a step from your 5 years"])).toEqual([
      "Mid level, close to your 5 years of experience",
    ]);
    expect(reasons(["Senior level, fits your 5 years"])).toEqual([
      "Senior level, right for your 5 years of experience",
    ]);
  });
});
