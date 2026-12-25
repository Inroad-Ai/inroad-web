import { describe, expect, it } from "vitest";

import { awayText, limitOf, limitText, waitingOnes } from "./live-limits";
import type { FoundView } from "./live-run";
import { autoIsOn, isReminder } from "./task-reminders";

const entry = (name: string, skippedBy = ""): FoundView => ({
  name,
  why: "",
  fit: "",
  index: 0,
  skippedBy,
});
const plan = { prepared: {}, handed: [], autoOff: ["Look for new jobs"], hideDone: false };

describe("how many a day", () => {
  it("reads the number, and no number means no end", () => {
    expect(limitOf("10 companies a day")).toBe(10);
    expect(limitOf("The 2 biggest changes")).toBe(2);
    expect(limitOf("All changes")).toBe(Infinity);
    expect(limitText("The 2 biggest changes")).toBe("We show you the 2 biggest changes.");
  });

  it("lets the ones over the limit wait, without counting those left out", () => {
    const found = [entry("A"), entry("B", "Skip B"), entry("C"), entry("D")];
    expect([...waitingOnes(found, "2 jobs a day")]).toEqual(["D"]);
    expect(waitingOnes(found, "All changes").size).toBe(0);
  });

  it("says what happens when the person is away", () => {
    const days = [true, true, true, true, true, false, false];
    expect(awayText({ stopWhenIdle: true, days })).toContain("we stop on 11 January");
    expect(awayText({ stopWhenIdle: false, days })).toContain("every weekday");
  });
});

describe("reminders", () => {
  it("knows a reminder to somebody else from a note to the person", () => {
    expect(isReminder("Remind Dr Lin Wei")).toBe(true);
    expect(isReminder("Remind you about Jonas")).toBe(false);
  });

  it("stops them all with one switch, and nothing else", () => {
    expect(autoIsOn("Remind Tomas", plan, { remind: false })).toBe(false);
    expect(autoIsOn("Remind Tomas", plan, { remind: true })).toBe(true);
    expect(autoIsOn("Check 2 email addresses", plan, { remind: false })).toBe(true);
    expect(autoIsOn("Look for new jobs", plan, { remind: true })).toBe(false);
  });
});
