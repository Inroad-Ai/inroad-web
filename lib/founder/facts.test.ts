import { describe, expect, it } from "vitest";

import { foundWho, fundingLine, headlineOf, reportedOn } from "./facts";

const round = { stage: null, amount_usd: null, reported_on: "2026-03-10", url: null };
const contact = (title: string | null) => ({
  contact: {
    route: "none" as const,
    people_found: false,
    person: {
      name: "Maya Osei",
      title,
      source_url: "https://a.example",
      own_site: true,
      links: [],
    },
  },
  people: [],
});

describe("fundingLine", () => {
  it("says only what the report says", () => {
    expect(fundingLine({ funding: { ...round, stage: "Series A", amount_usd: 12_500_000 } })).toBe(
      "Raised a Series A round, $12.5M",
    );
    expect(fundingLine({ funding: { ...round, stage: "Growth round" } })).toBe(
      "Raised a Growth round",
    );
    expect(fundingLine({ funding: round })).toBe("Raised funding");
  });

  it("is silent when no report names a round", () => {
    expect(fundingLine({ funding: null })).toBeNull();
  });
});

describe("reportedOn", () => {
  it("keeps the year", () => expect(reportedOn("2026-03-10")).toBe("Mar 2026"));
  it("drops a broken date", () => expect(reportedOn("soon")).toBeNull());
});

describe("foundWho", () => {
  it("names the role in words", () => {
    expect(foundWho(contact("Co-founder and CEO"))).toBe("Found the co-founder");
    expect(foundWho(contact("Operations"))).toBe("Found someone in Operations");
    expect(foundWho(contact(null))).toBe("Found someone to write to");
  });
});

describe("headlineOf", () => {
  it("drops a headline that only repeats the title", () => {
    expect(headlineOf({ title: "Founder", headline: "founder" })).toBeNull();
  });
});
