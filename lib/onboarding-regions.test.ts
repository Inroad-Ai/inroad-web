import { describe, expect, it } from "vitest";

import { normalizeRegions, regionsToSave, toggleRegion } from "./onboarding";

describe("regions", () => {
  it("lets more than four be picked", () => {
    let picked = [] as ReturnType<typeof toggleRegion>;
    for (const region of ["pakistan", "uae", "europe", "uk", "us", "canada"] as const) {
      picked = toggleRegion(picked, region);
    }
    expect(picked).toHaveLength(6);
  });

  it("anywhere replaces the others, and a specific region drops anywhere", () => {
    expect(toggleRegion(["uk", "us"], "worldwide")).toEqual(["worldwide"]);
    expect(toggleRegion(["worldwide"], "uk")).toEqual(["uk"]);
    expect(toggleRegion(["worldwide"], "worldwide")).toEqual([]);
  });

  it("saves anywhere alone, even if older data held others", () => {
    expect(normalizeRegions(["uk", "worldwide"])).toEqual(["worldwide"]);
    expect(regionsToSave(["relocation"], ["uk", "worldwide", "us"])).toEqual(["worldwide"]);
    expect(regionsToSave(["remote"], ["uk"])).toEqual([]);
  });
});
