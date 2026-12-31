import { describe, expect, it } from "vitest";

import type { FounderRun } from "@/lib/api-client/client";

import { compareCompetitors } from "./compare";

const competitor = (name: string) => ({ name, website: `https://${name}.example`, about: "" });

describe("compareCompetitors", () => {
  it("puts the competitor with most of your companies first, with its funders", () => {
    const run = {
      competitors: [competitor("alpha"), competitor("beta")],
      customers: [
        {
          rank: 1,
          name: "Shop",
          found_by: ["competitor_customers"],
          proof: [{ url: "https://beta.example/customers", quote: "Shop uses us" }],
        },
      ],
      investors: [{ name: "Fund", backs: [{ competitor: "beta" }] }],
    } as unknown as FounderRun;
    const [first, second] = compareCompetitors(run);
    expect(first).toMatchObject({ name: "beta", funders: ["Fund"] });
    expect(first.theirs.map((c) => c.name)).toEqual(["Shop"]);
    expect(second).toMatchObject({ name: "alpha", theirs: [], funders: [] });
  });

  it("is empty with no competitors", () => {
    expect(compareCompetitors({} as FounderRun)).toEqual([]);
  });
});
