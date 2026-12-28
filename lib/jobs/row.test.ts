import { describe, expect, it } from "vitest";

import { fitReasons, whereLine } from "./row";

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

describe("fitReasons", () => {
  it("keeps two reasons about the person and leaves proof out", () => {
    expect(
      fitReasons([
        "Open role on their own job board, seen 2026-12-28",
        "Matches your target Backend Engineer",
        "It names 2 of yours",
        "Senior level, fits your 4 years",
      ]),
    ).toEqual(["Matches your target Backend Engineer", "It names 2 of your skills"]);
    expect(fitReasons(null)).toEqual([]);
  });

  it("says a level in words that stand alone", () => {
    expect(fitReasons(["Mid level, a step from your 5 years"])).toEqual([
      "Mid level, close to your 5 years of experience",
    ]);
    expect(fitReasons(["Senior level, fits your 5 years"])).toEqual([
      "Senior level, right for your 5 years of experience",
    ]);
  });
});
