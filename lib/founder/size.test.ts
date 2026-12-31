import { describe, expect, it } from "vitest";

import { sizeBand, sizeText } from "./size";

describe("company size", () => {
  it("puts an estimate in a band", () => {
    expect([1, 10, 11, 50, 51, 200, 201].map(sizeBand)).toEqual([
      "tiny",
      "tiny",
      "small",
      "small",
      "medium",
      "medium",
      "large",
    ]);
  });

  it("says when it is an estimate and when it is not known", () => {
    expect(sizeText(40)).toBe("11 to 50 people (estimate)");
    expect(sizeText(0)).toBe("Size not on their website");
    expect(sizeText(undefined)).toBe("Size not on their website");
  });
});
