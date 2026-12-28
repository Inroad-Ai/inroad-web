import { describe, expect, it } from "vitest";

import { exampleProblem, foundNames, isStopped, nextLookText, toggleDay } from "./search-controls";

describe("search controls", () => {
  it("knows a stopped run", () => {
    expect(isStopped({ error_code: "stopped" })).toBe(true);
    expect(isStopped({ error_code: null })).toBe(false);
  });

  it("says when the next look is, or nothing when off", () => {
    expect(nextLookText("2027-01-05T12:00:00Z")).toContain("5 Jan");
    expect(nextLookText(null)).toBeNull();
    expect(nextLookText("soon")).toBeNull();
  });

  it("refuses an empty example or an email address", () => {
    expect(exampleProblem(" ")).toBeTruthy();
    expect(exampleProblem("sara@example.com")).toContain("email");
    expect(exampleProblem("Larkspur Hotels")).toBeNull();
  });

  it("names a few new companies and counts the rest", () => {
    expect(foundNames(["Harbor"], 1)).toBe("Harbor");
    expect(foundNames(["Harbor", "Kestrel"], 2)).toBe("Harbor and Kestrel");
    expect(foundNames(["Harbor", "Kestrel", "Marlow"], 5)).toBe("Harbor, Kestrel and 3 more");
  });
});

describe("toggleDay", () => {
  it("adds in week order, takes away, and keeps the last one", () => {
    expect(toggleDay([4], 0)).toEqual([0, 4]);
    expect(toggleDay([0, 4], 0)).toEqual([4]);
    expect(toggleDay([4], 4)).toEqual([4]);
  });
});
