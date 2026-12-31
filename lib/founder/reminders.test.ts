import { describe, expect, it } from "vitest";

import { dateValue, dayLabel, dueAt, isDueToday, nextFriday } from "./reminders";

const MONDAY = new Date(2027, 0, 4, 12);

describe("reminder dates", () => {
  it("turns a picked day into its morning", () => {
    expect(dueAt("2027-01-06")).toBe(new Date(2027, 0, 6, 9).toISOString());
    expect(dueAt("")).toBeNull();
  });

  it("finds the next Friday, never today", () => {
    expect(dateValue(nextFriday(MONDAY))).toBe("2027-01-08");
    expect(dateValue(nextFriday(new Date(2027, 0, 8)))).toBe("2027-01-15");
  });

  it("is due on its day and after", () => {
    expect(isDueToday(new Date(2027, 0, 4, 23).toISOString(), MONDAY)).toBe(true);
    expect(isDueToday(new Date(2027, 0, 1).toISOString(), MONDAY)).toBe(true);
    expect(isDueToday(new Date(2027, 0, 5, 0, 30).toISOString(), MONDAY)).toBe(false);
  });

  it("names near days", () => {
    expect(dayLabel(new Date(2027, 0, 4, 9).toISOString(), MONDAY)).toBe("Today");
    expect(dayLabel(new Date(2027, 0, 5, 9).toISOString(), MONDAY)).toBe("Tomorrow");
    expect(dayLabel(new Date(2027, 0, 9, 9).toISOString(), MONDAY)).toBe("9 Jan");
  });
});
