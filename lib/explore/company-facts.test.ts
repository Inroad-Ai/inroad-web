import { describe, expect, it } from "vitest";

import {
  companyNews,
  chargeLabel,
  countedLabel,
  countryLabel,
  foundedLabel,
  fundingLine,
  fundingSummary,
  moneyLabel,
  peopleLabel,
  sourceName,
  teamSizeLabel,
} from "./company-facts";

describe("foundedLabel", () => {
  it("shows a real year", () => {
    expect(foundedLabel(2021)).toBe("2021");
  });
  it("is null when not known, never a zero", () => {
    expect(foundedLabel(null)).toBeNull();
    expect(foundedLabel(0)).toBeNull();
  });
  it("rejects a value that cannot be a founding year", () => {
    expect(foundedLabel(1200)).toBeNull();
    expect(foundedLabel(3000)).toBeNull();
  });
});

describe("teamSizeLabel", () => {
  it("groups thousands", () => {
    expect(teamSizeLabel(2500)).toBe("2,500");
  });
  it("is null when not known, never a zero", () => {
    expect(teamSizeLabel(null)).toBeNull();
    expect(teamSizeLabel(0)).toBeNull();
  });
});

describe("countryLabel and chargeLabel", () => {
  it("trim and keep real text", () => {
    expect(countryLabel("  Pakistan ")).toBe("Pakistan");
    expect(chargeLabel("charges clinics per patient")).toBe("charges clinics per patient");
  });
  it("are null when blank or missing", () => {
    expect(countryLabel("   ")).toBeNull();
    expect(countryLabel(null)).toBeNull();
    expect(chargeLabel(undefined)).toBeNull();
  });
});

describe("fundingSummary and fundingLine", () => {
  it("is null when there is no round", () => {
    expect(fundingSummary(null)).toBeNull();
    expect(fundingLine(null)).toBeNull();
  });
  it("shows amount, stage and month, and marks a first round", () => {
    const funding = {
      amount_usd: 2_000_000,
      announced_on: "2026-07-01",
      stage: "Seed",
      is_first: true,
    };
    expect(fundingSummary(funding)).toEqual({
      amount: "$2M",
      stage: "Seed",
      when: "July 2026",
      isFirst: true,
    });
    expect(fundingLine(funding)).toBe("$2M Seed, July 2026");
  });
  it("stays honest when the amount is not disclosed", () => {
    const funding = {
      amount_usd: null,
      announced_on: "2026-03-01",
      stage: "Series A",
      is_first: false,
    };
    expect(fundingLine(funding)).toBe("Series A, March 2026");
  });
  it("falls back to just the month when nothing else is known", () => {
    const funding = { amount_usd: null, announced_on: "2026-03-01", stage: null, is_first: false };
    expect(fundingLine(funding)).toBe("Raised March 2026");
  });
});

describe("moneyLabel", () => {
  const round = { amount_usd: null, announced_on: "2026-05-01", stage: null, is_first: false };
  it("names the month this year and only the year before that", () => {
    expect(moneyLabel(round, 2026)).toBe("Raised in May");
    expect(moneyLabel(round, 2027)).toBe("Raised in 2026");
  });
  it("says when it was the first round, and is null with none", () => {
    expect(moneyLabel({ ...round, is_first: true }, 2026)).toBe("First money in May");
    expect(moneyLabel(null, 2026)).toBeNull();
  });
});

describe("peopleLabel and sourceName", () => {
  it("counts people, and is null when not known", () => {
    expect(peopleLabel(1300)).toBe("1,300 people");
    expect(peopleLabel(1)).toBe("1 person");
    expect(peopleLabel(null)).toBeNull();
  });
  it("names a source as people know it", () => {
    expect(sourceName("yc")).toBe("Y Combinator");
    expect(sourceName("norway_brreg")).toBe("Norway brreg");
  });
});

describe("countedLabel", () => {
  it("says today when the data was read today", () => {
    const now = new Date("2026-12-18T09:00:00Z");
    expect(countedLabel("2026-12-18", now)).toBe("Counted again today");
  });
  it("names the day when it was read earlier", () => {
    const now = new Date("2026-12-18T09:00:00Z");
    expect(countedLabel("2026-12-10", now)).toBe("Counted Dec 10, 2026");
  });
});

describe("companyNews", () => {
  const round = { amount_usd: 4_000_000, stage: null, announced_on: "2026-10-05", is_first: false };
  const facts = { latestFunding: null, fundingRounds12m: 0, hiringPosts90d: 0 };

  it("puts a round from the last year before hiring", () => {
    const both = { ...facts, latestFunding: round, fundingRounds12m: 1, hiringPosts90d: 3 };
    expect(companyNews(both)).toEqual({
      badge: "Raised money",
      line: "Raised $4M in October 2026",
    });
  });

  it("does not mark an old round as news", () => {
    expect(companyNews({ ...facts, latestFunding: round }).badge).toBeNull();
    expect(companyNews({ ...facts, latestFunding: round, hiringPosts90d: 1 })).toEqual({
      badge: "Hiring",
      line: "1 hiring post in 90 days",
    });
  });

  it("says nothing when nothing was found", () => {
    expect(companyNews(facts)).toEqual({ badge: null, line: null });
  });
});
