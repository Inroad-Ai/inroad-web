import { describe, expect, it } from "vitest";

import { isNothing, linesOf, marksFor, usesFact } from "./meet-message";

describe("isNothing", () => {
  it("knows the words that mean nothing was found", () => {
    for (const value of ["not stated", '"Not stated."', "N/A", " unknown "]) {
      expect(isNothing(value)).toBe(true);
    }
    expect(isNothing("Stated the plan")).toBe(false);
  });
});

describe("usesFact", () => {
  const fact = "We are about to hire our first data person.";

  it("matches the whole fact or a quote from it", () => {
    expect(usesFact("I read: we are about to hire our first data person, so hi.", fact)).toBe(true);
    expect(usesFact("You said “hire our first data” on the show.", fact)).toBe(true);
  });

  it("refuses anything looser", () => {
    expect(usesFact("You are hiring a data person soon.", fact)).toBe(false);
    expect(usesFact("You said “data person” once.", fact)).toBe(false);
    expect(usesFact("The role is not stated anywhere here", "not stated")).toBe(false);
  });

  it("needs more than a word or two", () => {
    expect(usesFact("I am a data engineer.", "Data engineer")).toBe(false);
  });
});

describe("marksFor", () => {
  it("marks each line with the proofs it uses", () => {
    const lines = linesOf("Hi Sam,\n\nI have hired two data engineers.\n");
    expect(marksFor(lines, [{ id: "a", text: "Hired two data engineers" }])).toEqual([[], ["a"]]);
  });
});
