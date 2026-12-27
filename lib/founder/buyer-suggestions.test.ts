import { describe, expect, it } from "vitest";

import { buyerSuggestions } from "./buyer-suggestions";

describe("buyerSuggestions", () => {
  it("offers ideas for every kind of product, with no repeats", () => {
    for (const kind of ["software", "physical", "service"] as const) {
      const ideas = buyerSuggestions(kind);
      expect(ideas.length).toBeGreaterThan(5);
      expect(new Set(ideas).size).toBe(ideas.length);
    }
  });

  it("keeps each idea short enough to pass the 200 character limit", () => {
    for (const kind of ["software", "physical", "service"] as const) {
      for (const idea of buyerSuggestions(kind)) expect(idea.length).toBeLessThan(60);
    }
  });
});
