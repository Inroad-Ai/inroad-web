import { describe, expect, it } from "vitest";

import { fitting, picked, PIPELINES, seedIntent } from "./pick";

const recommended = {
  kind: "recommended" as const,
  journey: "meet_people" as const,
  reason: "You want to meet founders.",
  label: "",
  details: { who: "Founders in fintech", where: "Karachi" },
  assumed: false,
};

describe("pipeline pick", () => {
  it("lists the four pipelines in the order of the screen", () => {
    expect(PIPELINES.map((p) => p.id)).toEqual(["job_seeker", "founder", "explore", "meet_people"]);
  });

  it("picks what fits, and nothing when it is unclear", () => {
    expect(fitting(recommended)).toBe("meet_people");
    expect(fitting({ kind: "keyword", journey: "founder" })).toBe("founder");
    expect(fitting({ kind: "unclear", reason: "" })).toBeNull();
    expect(fitting({ kind: "options", options: [] })).toBeNull();
    expect(fitting(null)).toBeNull();
  });

  it("lets a tap win", () => {
    expect(picked("explore", recommended)).toBe("explore");
    expect(picked(null, recommended)).toBe("meet_people");
  });

  it("fills the picked screen only from a recommendation for that pipeline", () => {
    expect(seedIntent(recommended, "meet_people")).toEqual({
      who: "Founders in fintech",
      where_text: "Karachi",
    });
    expect(
      seedIntent(
        { ...recommended, journey: "explore", details: { industry: "Payments" } },
        "explore",
      ),
    ).toEqual({ suggested_industry: "Payments" });
    expect(seedIntent(recommended, "explore")).toEqual({});
    expect(seedIntent(null, "explore")).toEqual({});
  });
});
