import { describe, expect, it } from "vitest";

import {
  exampleProblem,
  foundNames,
  isStopped,
  limitChoices,
  limitLabel,
  mondayTwice,
  nextLookText,
  toggleDay,
  weekLooks,
} from "./search-controls";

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

describe("the daily limit", () => {
  it("offers the usual choices and keeps one saved elsewhere", () => {
    expect(limitChoices(10)).toEqual([null, 5, 10, 20, 50]);
    expect(limitChoices(15)).toEqual([null, 5, 10, 15, 20, 50]);
    expect(limitLabel(null)).toBe("As many as we find");
    expect(limitLabel(10)).toBe("10 companies a day");
  });
});

describe("the second look on Monday", () => {
  const daily = { frequency: "daily", hour: 8, days: [0, 1], monday_twice: true };

  it("is six hours later, and shows in the week", () => {
    expect(mondayTwice(daily)).toEqual({ possible: true, hint: "Twice, at 08:00 and 14:00." });
    expect(mondayTwice({ frequency: "daily" }).hint).toBe("Twice, at 08:00 and 14:00.");
    expect(weekLooks(daily)).toEqual([
      { day: "Mon", at: "08:00 and 14:00" },
      { day: "Tue", at: "08:00" },
    ]);
  });

  it("needs Monday, and an hour that leaves room the same day", () => {
    expect(mondayTwice({ ...daily, days: [1] }).possible).toBe(false);
    expect(mondayTwice({ ...daily, hour: 17 }).possible).toBe(true);
    expect(mondayTwice({ ...daily, hour: 18 }).hint).toBe("Pick 17:00 or earlier to use this.");
    expect(weekLooks({ ...daily, hour: 18 })[0]?.at).toBe("18:00");
  });

  it("has no week to show for a weekly search or one without a time", () => {
    expect(weekLooks({ ...daily, frequency: "weekly" })).toEqual([]);
    expect(weekLooks({ ...daily, hour: null })).toEqual([]);
  });
});
