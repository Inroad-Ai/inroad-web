import { describe, expect, it } from "vitest";

import { founderZone, fromZoned, quickPicks, sendTime, timeProblem } from "./send-later";

describe("send later", () => {
  it("uses the saved zone, and the browser's while none is saved", () => {
    expect(founderZone("Asia/Karachi", "Europe/London")).toBe("Asia/Karachi");
    expect(founderZone("UTC", "Europe/London")).toBe("Europe/London");
    expect(founderZone(null, "")).toBe("UTC");
  });

  it("reads a typed time in the founder's zone, across a clock change", () => {
    expect(fromZoned("2026-12-29T09:00", "Asia/Karachi")).toBe("2026-12-29T04:00:00.000Z");
    expect(fromZoned("2027-03-28T09:00", "Europe/London")).toBe("2027-03-28T08:00:00.000Z");
    expect(fromZoned("", "UTC")).toBeNull();
  });

  it("offers tomorrow and Monday at 9 there", () => {
    // Already Tuesday in Karachi.
    const picks = quickPicks("Asia/Karachi", new Date("2026-12-28T20:00:00Z"));
    expect(picks).toEqual([
      { label: "Tomorrow 9:00", at: "2026-12-30T04:00:00.000Z" },
      { label: "Monday 9:00", at: "2027-01-04T04:00:00.000Z" },
    ]);
    expect(quickPicks("UTC", new Date("2027-01-03T10:00:00Z"))).toHaveLength(1);
  });

  it("refuses times too soon or too far", () => {
    const now = Date.parse("2026-12-28T10:00:00Z");
    expect(timeProblem("2026-12-28T11:00:00Z", now)).toBeNull();
    expect(timeProblem("2026-12-28T10:00:30Z", now)).toContain("at least");
    expect(timeProblem("2027-03-01T10:00:00Z", now)).toContain("30 days");
    expect(timeProblem(null, now)).toBe("Pick a date and time.");
  });

  it("shows the time in the zone", () => {
    expect(sendTime("2026-12-29T04:00:00Z", "Asia/Karachi")).toBe("Tue 29 Dec, 09:00");
  });
});
