import { describe, expect, it } from "vitest";

import { firstProduct } from "./first-product";
import { parseSetupAnswers } from "./setup-draft";

describe("parseSetupAnswers", () => {
  it("gives back what was kept", () => {
    const kept = { ...firstProduct("", null), website: "fernlight.example" };
    expect(parseSetupAnswers(JSON.stringify(kept))).toEqual(kept);
  });

  it("ignores nothing, broken text and another shape", () => {
    expect(parseSetupAnswers(null)).toBeNull();
    expect(parseSetupAnswers("{")).toBeNull();
    expect(parseSetupAnswers('{"website":1}')).toBeNull();
  });
});
