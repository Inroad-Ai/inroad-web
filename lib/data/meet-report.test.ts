import { describe, expect, it } from "vitest";

import { barShare, responseBand } from "./meet-report";

describe("responseBand", () => {
  it("names a same-day or next-day reply quick", () => {
    expect(responseBand(0)).toBe("quick");
    expect(responseBand(1)).toBe("quick");
  });

  it("names two to four days normal", () => {
    expect(responseBand(2)).toBe("normal");
    expect(responseBand(4)).toBe("normal");
  });

  it("names anything past four days slow", () => {
    expect(responseBand(5)).toBe("slow");
    expect(responseBand(30)).toBe("slow");
  });
});

describe("barShare", () => {
  it("returns 0 when there is no data", () => {
    expect(barShare(0, 0)).toBe(0);
    expect(barShare(0, 10)).toBe(0);
    expect(barShare(5, 0)).toBe(0);
  });

  it("returns the share capped at 1", () => {
    expect(barShare(5, 10)).toBeCloseTo(0.5);
    expect(barShare(12, 10)).toBe(1);
  });

  it("floors tiny shares at 0.05 so a single value stays visible", () => {
    expect(barShare(1, 1000)).toBeCloseTo(0.05);
  });
});
