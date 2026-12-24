import { describe, expect, it } from "vitest";

import {
  backsLine,
  investorStats,
  sourceHost,
  sourceLabel,
  type FounderInvestor,
  type InvestorBacking,
} from "./investors";

function backing(competitor: string, changes: Partial<InvestorBacking> = {}): InvestorBacking {
  return {
    competitor,
    source: "news",
    url: "https://www.news.example/raise",
    quote: "led by Northwind",
    ...changes,
  };
}

function investor(name: string, ...competitors: string[]): FounderInvestor {
  return { name, kind: "firm", backs: competitors.map((c) => backing(c)) };
}

describe("sourceHost", () => {
  it("keeps the host without www", () => {
    expect(sourceHost("https://www.news.example/a/b")).toBe("news.example");
  });

  it("gives null for a link that cannot be read", () => {
    expect(sourceHost("not a link")).toBeNull();
  });
});

describe("sourceLabel", () => {
  it("names the news site", () => {
    expect(sourceLabel(backing("Firecrawl"))).toBe("News on news.example");
  });

  it("says a portfolio page came from the investor", () => {
    expect(sourceLabel(backing("Firecrawl", { source: "portfolio" }))).toBe("Their portfolio page");
  });

  it("falls back when the news link cannot be read", () => {
    expect(sourceLabel(backing("Firecrawl", { url: "bad" }))).toBe("Funding news");
  });
});

describe("backsLine", () => {
  it("names one or two competitors in full", () => {
    expect(backsLine(investor("A", "Firecrawl"))).toBe("Firecrawl");
    expect(backsLine(investor("A", "Firecrawl", "Oxylabs"))).toBe("Firecrawl and Oxylabs");
  });

  it("counts the rest", () => {
    expect(backsLine(investor("A", "Firecrawl", "Oxylabs", "Decodo", "Parallel"))).toBe(
      "Firecrawl, Oxylabs and 2 more",
    );
  });
});

describe("investorStats", () => {
  it("counts investors, competitors covered and investors shared by competitors", () => {
    const stats = investorStats([
      investor("Northwind", "Firecrawl", "Oxylabs"),
      investor("Bluefield", "Firecrawl"),
    ]);

    expect(stats).toEqual({ investors: 2, competitors: 2, shared: 1 });
  });

  it("is all zero with no investors", () => {
    expect(investorStats([])).toEqual({ investors: 0, competitors: 0, shared: 0 });
  });
});
