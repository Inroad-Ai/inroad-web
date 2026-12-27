import { describe, expect, it } from "vitest";

import {
  PRESET_RULES,
  cleanRules,
  latestLetter,
  MAX_RULES,
  ownRules,
  ruleProblem,
  toggleRule,
  wordCount,
} from "./writing-rules";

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

describe("ready rules", () => {
  const preset = PRESET_RULES[0]!.rule;

  it("switches one on and off, and keeps her own apart", () => {
    const on = toggleRule(["Mine"], preset);
    expect(on).toEqual(["Mine", preset]);
    expect(toggleRule(on, preset.toUpperCase())).toEqual(["Mine"]);
    expect(ownRules(on)).toEqual([{ rule: "Mine", at: 0 }]);
  });
});

describe("latestLetter", () => {
  const draft = (person_id: string, created_at: string) => ({
    person_id,
    person_name: person_id,
    body: "Hi there",
    created_at,
  });

  it("takes the newest message to a person of this goal", () => {
    const drafts = [draft("a", "2026-01-01"), draft("b", "2026-01-03"), draft("x", "2026-01-09")];
    expect(latestLetter(drafts, [{ id: "a" }, { id: "b" }])?.name).toBe("b");
    expect(latestLetter(drafts, [])).toBeNull();
    expect(wordCount(" Hi  there\n friend ")).toBe(3);
  });
});
