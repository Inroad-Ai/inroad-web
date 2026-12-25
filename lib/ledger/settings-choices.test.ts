import { describe, expect, it } from "vitest";

import {
  PLANS,
  inviteProblem,
  nameFromEmail,
  planAdvice,
  timeIn,
  toastTime,
} from "./settings-choices";

const [free, starter] = PLANS;

describe("settings choices", () => {
  it("turns the clock for each city", () => {
    const now = new Date("2027-01-12T06:23:00Z");
    expect(timeIn("Karachi", now)).toBe("Karachi, 11:23");
    expect(timeIn("London", now)).toBe("London, 06:23");
    expect(timeIn("New York", now)).toBe("New York, 01:23");
  });

  it("keeps a sent message open as long as chosen, and nothing else", () => {
    expect(toastTime("Sent to Elena Ruiz", "30 seconds", true)).toBe(30_000);
    expect(toastTime("Saved", "30 seconds", false)).toBe(6000);
    expect(toastTime("Moved to Sent", "30 seconds", true)).toBe(12_000);
  });

  it("says when a plan is used up", () => {
    expect(starter && planAdvice({ read: 212, written: 15 }, starter)).toContain("about half");
    expect(free && planAdvice({ read: 212, written: 15 }, free)).toContain("used all");
  });

  it("only names a smaller plan that the use fits in", () => {
    expect(starter && planAdvice({ read: 10, written: 1 }, starter)).toContain("may be enough");
    expect(starter && planAdvice({ read: 64, written: 11 }, starter)).toContain("No need");
    expect(free && planAdvice({ read: 1, written: 0 }, free)).not.toContain("smaller");
  });

  it("checks an invite", () => {
    const omar = { name: "Omar", email: "omar@x.example", role: "read" as const, waiting: false };
    expect(inviteProblem("omar", [])).toContain("does not look");
    expect(inviteProblem("Omar@x.example", [omar])).toContain("already");
    expect(inviteProblem("ada@x.example", [omar])).toBe("");
    expect(nameFromEmail("ada.lind@x.example")).toBe("Ada Lind");
  });
});
