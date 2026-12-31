import { describe, expect, it } from "vitest";

import { matchesWords } from "./list-search";

describe("matchesWords", () => {
  it("needs every word, in any order and any case", () => {
    const known = ["Ada Example", null, "Library maintainer"];
    expect(matchesWords("maintainer ada", known)).toBe(true);
    expect(matchesWords("ada baker", known)).toBe(false);
  });

  it("matches everything when nothing is typed", () => {
    expect(matchesWords("   ", [undefined])).toBe(true);
  });
});
