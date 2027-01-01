import { describe, expect, it } from "vitest";

import { earlyResults, type ApiIndustryPreview } from "./explore-preview";

const PREVIEW: ApiIndustryPreview = {
  companies: [
    {
      domain: "volt.example.com",
      name: "Volt",
      one_line: "Builds batteries.",
      sub_industry: "storage",
      checked: true,
    },
    { domain: "fizz.example.com", name: "Fizz" },
  ],
  parts: [
    { slug: "grid", name: "Grid software", companies: 1 },
    { slug: "storage", name: "Energy storage", companies: 4 },
  ],
  events: [],
  people: [],
  problems: [
    { slug: "heat", title: "Homes lose heat", summary: "Old homes leak.", company_count: 3 },
  ],
  communities: [],
};

describe("earlyResults", () => {
  it("is nothing until the API sends something", () => {
    expect(earlyResults(undefined)).toBeUndefined();
    expect(earlyResults(null)).toBeUndefined();
  });

  it("marks a company that is still being checked", () => {
    const early = earlyResults(PREVIEW);
    expect(early?.companies).toEqual([
      {
        key: "volt.example.com",
        name: "Volt",
        site: "https://volt.example.com",
        line: "Builds batteries.",
        part: "Energy storage",
        checked: true,
      },
      {
        key: "fizz.example.com",
        name: "Fizz",
        site: "https://fizz.example.com",
        line: undefined,
        part: undefined,
        checked: false,
      },
    ]);
  });

  it("puts the largest part first and keeps each problem's count", () => {
    const early = earlyResults(PREVIEW);
    expect(early?.parts.map((part) => part.name)).toEqual(["Energy storage", "Grid software"]);
    expect(early?.problems[0].companyCount).toBe(3);
  });
});
