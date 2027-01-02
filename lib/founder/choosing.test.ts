import { describe, expect, it } from "vitest";

import type { FounderCheck } from "@/lib/api-client/founder-fit";

import {
  inMatchOrder,
  changesLine,
  matchCounts,
  matchWords,
  sameChecks,
  tallyWords,
  wayOf,
  type PreviewCompany,
} from "./choosing";

const company = (
  name: string,
  before: PreviewCompany["before"],
  after: PreviewCompany["after"],
): PreviewCompany => ({ rank: 1, name, before, after, fails: [] });

const UP = company("Acme", "partial", "strong");
const DOWN = company("Globex", "good", "partial");
const SAME = company("Initech", "good", "good");

describe("what changes", () => {
  it("knows which way a company goes and says so", () => {
    expect([UP, DOWN, SAME].map(wayOf)).toEqual(["up", "down", "same"]);
    expect(matchWords(UP)).toBe("Strong match, was possible match");
    expect(matchWords(SAME)).toBe("Good match");
  });

  it("sums it up in one line", () => {
    expect(changesLine([UP, DOWN, SAME])).toBe("1 company moves up and 1 moves down.");
    expect(changesLine([UP, UP])).toBe("2 companies move up.");
    expect(changesLine([DOWN])).toBe("1 company moves down.");
    expect(changesLine([SAME])).toBe("No company changes its match.");
    expect(changesLine([])).toBe("You have no companies yet.");
  });

  it("puts the best matches first, and the ones that change before them while trying", () => {
    const other = company("Umbrella", "strong", "strong");
    const names = (trying: boolean) => inMatchOrder([SAME, DOWN, other], trying).map((c) => c.name);
    expect(names(false)).toEqual(["Umbrella", "Initech", "Globex"]);
    expect(names(true)).toEqual(["Globex", "Umbrella", "Initech"]);
  });

  it("counts each match before and after", () => {
    expect(matchCounts([UP, DOWN, SAME]).map((m) => [m.rating, m.before, m.after])).toEqual([
      ["strong", 0, 1],
      ["good", 2, 1],
      ["partial", 1, 1],
      ["unclear", 0, 0],
    ]);
  });
});

it("says how many pass a check, leaving out what is zero", () => {
  expect(tallyWords({ id: "a", passes: 14, fails: 2, unknown: 5 })).toBe(
    "14 yes, 2 no, 5 to check yourself",
  );
  expect(tallyWords({ id: "a", passes: 3, fails: 0, unknown: 0 })).toBe("3 yes");
  expect(tallyWords({ id: "a", passes: 0, fails: 0, unknown: 0 })).toBe("");
  expect(tallyWords(undefined)).toBe("");
});

describe("sameChecks", () => {
  const check: FounderCheck = { id: "a", label: "A", kind: "recent", importance: 3 };
  it("ignores fields left at their usual value", () => {
    const written = { id: "a", label: "A", kind: "recent", words: [] } as unknown as FounderCheck;
    expect(sameChecks([check], [written])).toBe(true);
  });

  it("sees a moved slider and a removed check", () => {
    expect(sameChecks([check], [{ ...check, importance: 4 }])).toBe(false);
    expect(sameChecks([check], [])).toBe(false);
  });
});
