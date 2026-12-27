import { describe, expect, it } from "vitest";

import { cleanRules, MAX_RULES, ruleProblem } from "./writing-rules";

describe("cleanRules", () => {
  it("trims, drops empties and repeats, and keeps ten", () => {
    expect(cleanRules(["  Be short ", "", "be short", "No emoji"])).toEqual([
      "Be short",
      "No emoji",
    ]);
    expect(cleanRules(Array.from({ length: 14 }, (_, i) => `Rule ${i}`))).toHaveLength(MAX_RULES);
  });
});

describe("ruleProblem", () => {
  it("says why a rule cannot be saved", () => {
    expect(ruleProblem([], "  ")).toBe("Write the rule first.");
    expect(ruleProblem(["Be short"], "be short")).toBe("You already have that rule.");
    expect(ruleProblem(["Be short"], "be short", 0)).toBeNull();
    expect(
      ruleProblem(
        Array.from({ length: 10 }, (_, i) => `R${i}`),
        "One more",
      ),
    ).toBe("You can have 10 rules.");
  });
});
