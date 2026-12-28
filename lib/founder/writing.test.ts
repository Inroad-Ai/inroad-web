import { describe, expect, it } from "vitest";

import { FOUNDER_RULES, founderOwnRules } from "./writing";

describe("founderOwnRules", () => {
  it("keeps only the founder's own rules, with their place in the list", () => {
    const ready = FOUNDER_RULES[0]?.rule ?? "";
    expect(founderOwnRules([ready.toUpperCase(), "No jargon"])).toEqual([
      { rule: "No jargon", at: 1 },
    ]);
  });
});
