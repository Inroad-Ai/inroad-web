import { describe, expect, it } from "vitest";

import { MARKET } from "./own-market";
import { comingLine, marketWith, orderLine } from "./rules-market";
import { firstRules } from "./rules-store";
import { settingsStores } from "./settings-store";

const rules = firstRules("map");
const settings = settingsStores.of("map").getInitial();

describe("the market follows the rules in use", () => {
  it("shows every part and nothing else at the start", () => {
    const { parts, coming } = marketWith(rules);
    expect(new Set(parts)).toEqual(new Set(MARKET));
    expect(coming).toEqual([]);
    expect(comingLine(coming, settings)).toBe("");
  });

  it("names a part that is counted from now on, and says when it comes", () => {
    const { coming } = marketWith({ ...rules, letIn: ["Medical devices"] });
    expect(coming).toEqual(["Medical devices"]);
    expect(comingLine(coming, settings)).toBe(
      "Medical devices comes on the map after the next count, tomorrow at 08:00.",
    );
    expect(comingLine(coming, { ...settings, days: settings.days.map(() => false) })).toContain(
      "when we count again",
    );
  });

  it("says which rules count the most, and never one that is ignored", () => {
    expect(orderLine([5, 5, 1, 2, 1])).toBe(
      "What counts most: new companies this year and money raised",
    );
    expect(orderLine([3, 5, 1, 2, 1])).toBe("What counts most: money raised");
    expect(orderLine([1, 1, 1, 1, 1])).toContain("on ignore");
  });

  it("drops a part that is left out, and keeps the order of the rules", () => {
    const { parts } = marketWith({ ...rules, never: ["Insurance"], values: [1, 1, 1, 5, 1] });
    expect(parts.map((part) => part.name)).not.toContain("Insurance");
    expect(parts[0]?.name).toBe("Pharmacy");
  });
});
