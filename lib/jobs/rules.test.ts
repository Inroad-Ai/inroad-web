import { describe, expect, it } from "vitest";

import { changesSummary, ruleChanges, type JobRuleSet } from "./rules";

const saved: JobRuleSet = {
  targetRoles: ["Data Analyst", "Research Analyst"],
  workPreference: ["hybrid"],
  regions: [],
  excludedPlaces: [],
};

describe("ruleChanges", () => {
  it("says what was added and taken away, in the words on screen", () => {
    const draft = {
      ...saved,
      targetRoles: ["Data Analyst", "Insight Analyst"],
      workPreference: ["hybrid", "relocation"],
    };
    const changes = ruleChanges(saved, draft);
    expect(changes).toEqual([
      {
        id: "targetRoles",
        label: "Target roles",
        added: ["Insight Analyst"],
        removed: ["Research Analyst"],
      },
      {
        id: "workPreference",
        label: "Work preference",
        added: ["Open to relocation"],
        removed: [],
      },
    ]);
    expect(changesSummary(changes)).toBe("2 added, 1 taken away.");
  });

  it("names a country and leaves a role as it was typed", () => {
    const draft = { ...saved, targetRoles: [...saved.targetRoles, "uk"], excludedPlaces: ["FR"] };
    expect(ruleChanges(saved, draft).map(({ added }) => added)).toEqual([["uk"], ["France"]]);
  });

  it("is empty when nothing or only the order is different", () => {
    expect(ruleChanges(saved, saved)).toEqual([]);
    const turned = { ...saved, targetRoles: [...saved.targetRoles].reverse() };
    expect(ruleChanges(saved, turned)).toEqual([]);
    expect(changesSummary([])).toBe("Nothing is different yet.");
  });
});
