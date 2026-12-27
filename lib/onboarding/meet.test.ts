import { describe, expect, it } from "vitest";

import { meetIntent, MEET_KEYS, replaceKeys, startingPlaces } from "./meet";

describe("meet people", () => {
  it("saves who, and why and where only when given", () => {
    expect(meetIntent(" Founders ", " ", [])).toEqual({ who: "Founders" });
    const gulf = startingPlaces({ where: ["Gulf countries"] });
    expect(meetIntent("Founders", "Learn", gulf)).toEqual({
      who: "Founders",
      why: "Learn",
      where: ["Gulf countries"],
    });
  });

  it("starts from saved places, or the place the recommendation read", () => {
    expect(startingPlaces({ where: ["Karachi", 3] }).map((p) => p.name)).toEqual(["Karachi"]);
    expect(startingPlaces({ where_text: "Bay Area" })).toEqual([
      { kind: "city", name: "Bay Area", country: null },
    ]);
    expect(startingPlaces({})).toEqual([]);
  });

  it("replaces its own keys and keeps the others", () => {
    expect(
      replaceKeys({ who: "a", why: "b", where_text: "c", industry: "Payments" }, MEET_KEYS, {
        who: "d",
      }),
    ).toEqual({ industry: "Payments", who: "d" });
  });
});
