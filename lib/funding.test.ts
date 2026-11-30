import { describe, expect, it } from "vitest";

import { announcedMonth, companyFunding } from "./funding";

const round = { label: "Series A", announced_on: "2026-03-14", source: null };

describe("announcedMonth", () => {
  it("formats full dates and year-month values", () => {
    expect(announcedMonth("2026-03-14")).toBe("Mar 2026");
    expect(announcedMonth("2025-12")).toBe("Dec 2025");
  });

  it("returns null for missing or unusable values", () => {
    expect(announcedMonth(null)).toBeNull();
    expect(announcedMonth("soon")).toBeNull();
    expect(announcedMonth("2026-13-01")).toBeNull();
  });
});

describe("companyFunding", () => {
  it("prefers the tracked round and adds its month", () => {
    const profile = { funding: "Raised $1M" } as never;
    expect(companyFunding({ funding_round: round, profile })).toEqual({
      label: "Series A",
      month: "Mar 2026",
    });
  });

  it("leaves the month out when the round has no date", () => {
    expect(
      companyFunding({ funding_round: { ...round, announced_on: null }, profile: null }),
    ).toEqual({ label: "Series A", month: null });
  });

  it("falls back to the profile funding", () => {
    const profile = { funding: " Seed round " } as never;
    expect(companyFunding({ profile })).toEqual({ label: "Seed round", month: null });
    expect(companyFunding({ funding_round: null, profile })?.label).toBe("Seed round");
  });

  it("returns null when neither exists or both are blank", () => {
    expect(companyFunding({ profile: null })).toBeNull();
    const profile = { funding: "  " } as never;
    expect(companyFunding({ funding_round: { ...round, label: " " }, profile })).toBeNull();
  });
});
