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
    expect(timeIn("Karachi")).toBe("Karachi, 08:12");
    expect(timeIn("London")).toBe("London, 03:12");
    expect(timeIn("New York")).toBe("New York, 22:12");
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

  it("checks an invite", () => {
    const omar = { name: "Omar", email: "omar@x.example", role: "read" as const, waiting: false };
    expect(inviteProblem("omar", [])).toContain("does not look");
    expect(inviteProblem("Omar@x.example", [omar])).toContain("already");
    expect(inviteProblem("ada@x.example", [omar])).toBe("");
    expect(nameFromEmail("ada.lind@x.example")).toBe("Ada Lind");
  });
});
