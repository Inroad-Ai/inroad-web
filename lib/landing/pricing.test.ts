import { describe, expect, it } from "vitest";

import { COSTS, PLANS, PRICING_NOTE } from "./pricing";

describe("landing prices", () => {
  it("are the ones inroad-api charges by default", () => {
    expect(PLANS.map((p) => [p.name, p.price, p.per])).toEqual([
      ["Free", "$0", ""],
      ["Pro", "$19", "a month"],
      ["Small pack", "$10", "once"],
      ["Large pack", "$25", "once"],
    ]);
    expect(COSTS.map((c) => [c.free, parseInt(c.credits)])).toEqual([
      ["5", 1],
      ["3", 5],
      ["3", 10],
      ["3", 20],
      ["3", 20],
      ["None", 2],
    ]);
  });

  it("offer files in Ask only with Pro", () => {
    const withFiles = PLANS.filter((p) => p.points.some((point) => /files/i.test(point)));
    expect(withFiles.map((p) => p.name)).toEqual(["Pro"]);
  });

  it("use no em dash", () => {
    expect(JSON.stringify([PLANS, COSTS, PRICING_NOTE])).not.toContain("\u2014");
  });
});
