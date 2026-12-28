import { describe, expect, it } from "vitest";

import { byReason, NO_REASON, reasonLine } from "./lost-reasons";

const card = (lostReason: string | null) => ({ lostReason });

describe("why they said no", () => {
  it("counts each reason, the most common first", () => {
    const cards = [
      card("No budget this year"),
      card(null),
      card("They already use another tool"),
      card("They already use another tool"),
    ];
    expect(byReason(cards).map((g) => [g.reason, g.cards.length])).toEqual([
      ["They already use another tool", 2],
      ["No budget this year", 1],
      [NO_REASON, 1],
    ]);
    expect(reasonLine(cards)).toBe("Two already use another tool, one has no budget this year.");
  });

  it("counts typed reasons together and says nothing with none", () => {
    expect(reasonLine([card("Legal said no"), card("Merged")])).toBe("Two had another reason.");
    expect(reasonLine([card(null), card("  ")])).toBe("");
  });
});
