import { describe, expect, it } from "vitest";

import type { FounderCustomer } from "@/lib/api-client/client";

import type { FounderInvestor } from "./investors";
import {
  backedCompetitors,
  competitorPlaces,
  filterCompetitors,
  filterInvestors,
  NO_COMPETITOR_FILTERS,
  NO_INVESTOR_FILTERS,
  SEVERAL,
  type CompetitorRow,
} from "./market-lists";

const row = (name: string, change: Partial<CompetitorRow> = {}, place?: string): CompetitorRow => ({
  competitor: {
    name,
    website: `https://${name.toLowerCase()}.example`,
    about: `${name} replays chats`,
    facts: place ? { place } : null,
  } as CompetitorRow["competitor"],
  theirs: [],
  funders: [],
  ...change,
});

const rows = [
  row("Veritrace", { theirs: [{} as FounderCustomer] }, "Austin"),
  row("Truecheck", { funders: ["Northwind Capital"] }, "Paris"),
  row("Replaydesk"),
];
const competitors = (change: Partial<typeof NO_COMPETITOR_FILTERS>) =>
  filterCompetitors(rows, { ...NO_COMPETITOR_FILTERS, ...change }).map((r) => r.competitor.name);

const investor = (name: string, kind: "firm" | "angel", ...backs: string[]): FounderInvestor => ({
  name,
  kind,
  backs: backs.map((competitor) => ({
    competitor,
    source: "news",
    url: "https://news.example/a",
    quote: "led the round",
  })),
});
const investors = [
  investor("Northwind Capital", "firm", "Truecheck", "Veritrace"),
  investor("Sam Lee", "angel", "Veritrace"),
];
const names = (change: Partial<typeof NO_INVESTOR_FILTERS>) =>
  filterInvestors(investors, { ...NO_INVESTOR_FILTERS, ...change }).map((each) => each.name);

describe("the Competitors list", () => {
  it("shows everyone until something narrows it", () => {
    expect(competitors({})).toHaveLength(3);
  });

  it("finds by name, what they do and who funded them", () => {
    expect(competitors({ query: " verit " })).toEqual(["Veritrace"]);
    expect(competitors({ query: "northwind" })).toEqual(["Truecheck"]);
    expect(competitors({ query: "replays chats" })).toHaveLength(3);
  });

  it("keeps the ones your companies use, the funded ones and one place", () => {
    expect(competitors({ show: "used" })).toEqual(["Veritrace"]);
    expect(competitors({ show: "funded" })).toEqual(["Truecheck"]);
    expect(competitors({ place: "Paris" })).toEqual(["Truecheck"]);
    expect(competitorPlaces(rows)).toEqual(["Austin", "Paris"]);
  });
});

describe("the Investors list", () => {
  it("finds by name and by the competitor they back", () => {
    expect(names({ query: "sam" })).toEqual(["Sam Lee"]);
    expect(names({ query: "truecheck" })).toEqual(["Northwind Capital"]);
  });

  it("filters by kind, competitor and backing several", () => {
    expect(names({ kind: "angel" })).toEqual(["Sam Lee"]);
    expect(names({ backs: "Truecheck" })).toEqual(["Northwind Capital"]);
    expect(names({ backs: SEVERAL })).toEqual(["Northwind Capital"]);
    expect(backedCompetitors(investors)).toEqual(["Truecheck", "Veritrace"]);
  });
});
