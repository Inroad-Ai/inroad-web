import { describe, expect, it } from "vitest";

import type { ExploreCompany } from "@/lib/data/explore";

import {
  companiesCsv,
  filterCompanies,
  NO_FILTERS,
  partsOf,
  sortCompanies,
  viewCounts,
} from "./company-list";

const company = (key: string, facts: Partial<ExploreCompany> = {}): ExploreCompany => ({
  key,
  name: key,
  oneLine: "Stores power.",
  quote: "We store power.",
  subIndustry: null,
  problem: null,
  problemSlug: null,
  foundedYear: null,
  teamSize: null,
  country: null,
  charge: null,
  latestFunding: null,
  softwareRoles90d: 0,
  fundingRounds12m: 0,
  hiringPosts90d: 0,
  roleWords: [],
  sources: [],
  ...facts,
});

const round = { amount_usd: null, announced_on: "2026-03-01", stage: null, is_first: false };
const alpha = company("alpha", { foundedYear: 2026, teamSize: 9, subIndustry: "Batteries" });
const bravo = company("bravo", {
  foundedYear: 2019,
  teamSize: 501,
  subIndustry: "Solar",
  latestFunding: round,
  country: "Germany",
});
const carol = company("carol", { subIndustry: "Solar", teamSize: 50 });
const blank = company("blank");
const all = [blank, bravo, alpha, carol];
const known = { year: 2026, isWatched: (c: ExploreCompany) => c.key === "bravo" };
const keys = (list: ExploreCompany[]) => list.map((c) => c.key);

describe("viewCounts", () => {
  it("counts each view, and never counts an unknown year as new", () => {
    expect(viewCounts(all, known)).toEqual({ watch: 1, new: 1, raised: 1, all: 4 });
  });
  it("gives no count for You watch until the saved list is known", () => {
    expect(viewCounts(all, { year: 2026, isWatched: null }).watch).toBeUndefined();
  });
});

describe("filterCompanies", () => {
  const pick = (filters: Partial<typeof NO_FILTERS>) =>
    keys(filterCompanies(all, { ...NO_FILTERS, ...filters }, known));

  it("keeps everything with no filter", () => {
    expect(pick({})).toHaveLength(4);
  });
  it("filters by view, part and words", () => {
    expect(pick({ view: "watch" })).toEqual(["bravo"]);
    expect(pick({ part: "Solar" })).toEqual(["bravo", "carol"]);
    expect(pick({ query: "  GERMANY " })).toEqual(["bravo"]);
  });
  it("puts each team size in one group and leaves unknown sizes out", () => {
    expect(pick({ team: "small" })).toEqual(["alpha"]);
    expect(pick({ team: "medium" })).toEqual(["carol"]);
    expect(pick({ team: "large" })).toEqual(["bravo"]);
  });
  it("applies every filter together", () => {
    expect(pick({ part: "Solar", team: "small" })).toEqual([]);
  });
});

describe("sortCompanies", () => {
  it("puts unknown facts last and does not change the list it is given", () => {
    expect(keys(sortCompanies(all, "newest"))).toEqual(["alpha", "bravo", "blank", "carol"]);
    expect(keys(sortCompanies(all, "team"))).toEqual(["bravo", "carol", "alpha", "blank"]);
    expect(keys(sortCompanies(all, "part"))).toEqual(["alpha", "bravo", "carol", "blank"]);
    expect(keys(all)).toEqual(["blank", "bravo", "alpha", "carol"]);
  });
});

describe("partsOf", () => {
  it("lists the biggest part first and skips companies with none", () => {
    expect(partsOf(all)).toEqual(["Solar", "Batteries"]);
  });
});

describe("companiesCsv", () => {
  it("leaves an unknown fact empty and keeps a counted zero", () => {
    const [, row] = companiesCsv([blank], known.isWatched).split("\r\n");
    expect(row).toBe('"blank","blank","","Stores power.","","","","","","0","0","0","No"');
  });
  it("leaves Watching empty when the saved list is not known", () => {
    expect(companiesCsv([blank], null)).toMatch(/"0","0","0",""$/);
  });
});
