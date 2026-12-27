import { describe, expect, it } from "vitest";

import { moveWords, ruleLeavingOut, sameWeights, weightWords } from "./choosing";

const weights = { role: 1, field: 2, place: 3, subject: 4, open_to_talk: 5, can_help: 6 };

describe("sameWeights", () => {
  it("compares all six", () => {
    expect(sameWeights(weights, { ...weights })).toBe(true);
    expect(sameWeights(weights, { ...weights, can_help: 7 })).toBe(false);
  });
});

describe("weightWords", () => {
  it("names a value so a number is never alone", () => {
    expect([0, 20, 50, 70, 90].map(weightWords)).toEqual([
      "Ignore",
      "A little",
      "Some",
      "Important",
      "Very important",
    ]);
  });
});

describe("moveWords", () => {
  it("says up, down or same from positions that start at 1", () => {
    expect([moveWords(3, 1), moveWords(1, 2), moveWords(4, 4)]).toEqual(["Up 2", "Down 1", "Same"]);
  });
});

describe("ruleLeavingOut", () => {
  it("finds the entry inside the title, whatever the case", () => {
    expect(ruleLeavingOut("Angel Investor", ["recruiter", "investor"])).toBe("investor");
    expect(ruleLeavingOut("Founder", ["investor", ""])).toBeNull();
  });
});
