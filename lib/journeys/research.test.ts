import { describe, expect, it } from "vitest";

import { researchIsBusy } from "./research";

describe("researchIsBusy", () => {
  it("is busy while the plan waits or runs", () => {
    expect(researchIsBusy("pending")).toBe(true);
    expect(researchIsBusy("running")).toBe(true);
  });
  it("is not busy when it ended, never ran or agents is off", () => {
    for (const s of ["completed", "failed", "none", "unavailable", undefined]) {
      expect(researchIsBusy(s)).toBe(false);
    }
  });
});
