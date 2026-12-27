import { describe, expect, it } from "vitest";

import { moveWords, ruleLeavingOut, sameWeights, stepOf, valueAt, weightWords } from "./choosing";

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

describe("slider steps", () => {
  it("puts a saved value on the step that shares its word", () => {
    expect([0, 5, 34, 35, 60, 85, 100].map(stepOf)).toEqual([0, 1, 1, 2, 3, 4, 4]);
  });

  it("saves the step's value, and the default again on the default's step", () => {
    expect(valueAt(3, 50)).toBe(70);
    expect(valueAt(2, 45)).toBe(45);
    expect(valueAt(0, 45)).toBe(0);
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
