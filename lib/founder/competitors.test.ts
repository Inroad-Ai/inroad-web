import { describe, expect, it } from "vitest";

import type { FounderCustomer } from "@/lib/api-client/client";

import { customersOf, usesCompetitors, type FounderCompetitor } from "./competitors";

const firecrawl: FounderCompetitor = {
  name: "Firecrawl",
  website: "https://firecrawl.dev",
  about: "Web scraping API",
};
const apify: FounderCompetitor = {
  name: "Apify",
  website: "https://www.apify.com/",
  about: "Scraping platform",
};

const customer = (change: Partial<FounderCustomer> = {}): FounderCustomer => ({
  kind: "company",
  checking: false,
  checked: true,
  staff: 0,
  name: "Acme",
  url: "https://acme.test",
  customer_type: "ai",
  why: "Builds agents",
  rank: 1,
  found_by: ["competitor_customers"],
  proof: [{ quote: "Trusted by Acme", url: "https://www.firecrawl.dev/customers" }],
  contact: { route: "none", people_found: false },
  ...change,
});

describe("usesCompetitors", () => {
  it("matches the proof host to the competitor site, with or without www", () => {
    const [use] = usesCompetitors(customer(), [firecrawl]);
    expect(use.competitor.name).toBe("Firecrawl");
    expect(use.proofUrl).toBe("https://www.firecrawl.dev/customers");
    expect(use.quote).toBe("Trusted by Acme");
    const bare = customer({ proof: [{ quote: "Q", url: "https://apify.com/customers" }] });
    expect(usesCompetitors(bare, [apify]).map((each) => each.competitor.name)).toEqual(["Apify"]);
  });

  it("does not match a customer that was not found through competitor pages", () => {
    expect(usesCompetitors(customer({ found_by: ["web_search"] }), [firecrawl])).toEqual([]);
    expect(usesCompetitors(customer({ found_by: undefined }), [firecrawl])).toEqual([]);
  });

  it("returns one entry per competitor that lists the company", () => {
    const both = customer({
      proof: [
        { quote: "A", url: "https://www.firecrawl.dev/customers" },
        { quote: "B", url: "https://apify.com/customers" },
      ],
    });
    expect(usesCompetitors(both, [firecrawl, apify]).map((use) => use.competitor.name)).toEqual([
      "Firecrawl",
      "Apify",
    ]);
  });

  it("ignores an unknown host, and a host that only contains the competitor's name", () => {
    const other = customer({ proof: [{ quote: "Q", url: "https://example.com/customers" }] });
    expect(usesCompetitors(other, [firecrawl])).toEqual([]);
    const lookalike = customer({ proof: [{ quote: "Q", url: "https://notfirecrawl.dev/x" }] });
    expect(usesCompetitors(lookalike, [firecrawl])).toEqual([]);
    expect(
      usesCompetitors(customer({ proof: [{ quote: "Q", url: "not a url" }] }), [firecrawl]),
    ).toEqual([]);
  });
});

describe("customersOf", () => {
  it("lists the customers a competitor's page names, once each", () => {
    const listed = customer({
      rank: 2,
      name: "Beta",
      proof: [
        { quote: "A", url: "https://firecrawl.dev/customers" },
        { quote: "B", url: "https://www.firecrawl.dev/customers" },
      ],
    });
    const other = customer({ rank: 3, name: "Gamma", found_by: ["yc"] });
    expect(customersOf(firecrawl, [customer(), listed, other]).map((each) => each.name)).toEqual([
      "Acme",
      "Beta",
    ]);
    expect(customersOf(apify, [customer()])).toEqual([]);
  });
});
