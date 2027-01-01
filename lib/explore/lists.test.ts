import { describe, expect, it } from "vitest";

import { ANY, counted, matches, shownFilters, valueFilter } from "./lists";

describe("matches", () => {
  it("finds every word in any order and any case", () => {
    expect(matches("storage GRID", "Grid batteries", "long storage")).toBe(true);
    expect(matches("storage solar", "Grid storage")).toBe(false);
  });

  it("keeps everything when nothing is typed", () => {
    expect(matches("   ", null, undefined)).toBe(true);
  });
});

describe("valueFilter", () => {
  const make = (value: string, counts: Record<string, number>) =>
    valueFilter({
      id: "kind",
      label: "Kind",
      all: "All news",
      value,
      choices: Object.entries(counts).map(([id, count]) => ({ id, label: id, count })),
      onChange: () => {},
    });

  it("leaves out values the list does not have", () => {
    expect(make(ANY, { Funding: 2, Hiring: 0, Launches: 1 })?.options.map((o) => o.label)).toEqual([
      "All news",
      "Funding (2)",
      "Launches (1)",
    ]);
  });

  it("is not there when it cannot narrow anything", () => {
    expect(make(ANY, { Funding: 2, Hiring: 0 })).toBeNull();
    expect(make(ANY, {})).toBeNull();
  });

  it("stays while its value is on, so it can be turned off", () => {
    expect(make("Hiring", { Funding: 0, Hiring: 0 })?.options.map((o) => o.id)).toEqual([
      ANY,
      "Hiring",
    ]);
  });

  it("drops the filters that are not there", () => {
    expect(shownFilters([make(ANY, {}), make(ANY, { a: 1, b: 1 })])).toHaveLength(1);
  });
});

describe("counted", () => {
  it("says one and many", () => {
    expect(counted(1, "company", "companies")).toBe("1 company");
    expect(counted(1204, "company", "companies")).toBe("1,204 companies");
  });
});
