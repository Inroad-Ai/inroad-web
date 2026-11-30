import { describe, expect, it } from "vitest";

import type { DiscoverQuery } from "@/lib/api-client/client";

import { filterText, groupQueries } from "./discover-queries";

const card = (slug: string, category: string): DiscoverQuery => ({
  slug,
  label: slug,
  category,
  filters: {},
});

describe("groupQueries", () => {
  it("orders known categories and keeps card order inside each", () => {
    const groups = groupQueries([
      card("a", "role"),
      card("b", "industry_location"),
      card("c", "role"),
      card("d", "visa_sponsor"),
    ]);
    expect(groups.map((g) => g.category)).toEqual(["industry_location", "role", "visa_sponsor"]);
    expect(groups[1].queries.map((q) => q.slug)).toEqual(["a", "c"]);
  });

  it("appends a category the web does not know yet", () => {
    const groups = groupQueries([card("a", "new_kind"), card("b", "signal")]);
    expect(groups.map((g) => g.category)).toEqual(["signal", "new_kind"]);
    expect(groups[1].title).toBe("new kind");
  });

  it("returns nothing for an empty catalog", () => {
    expect(groupQueries([])).toEqual([]);
  });
});

describe("filterText", () => {
  it("joins lists and stringifies numbers", () => {
    expect(filterText(["java", "kotlin"])).toBe("java, kotlin");
    expect(filterText(90)).toBe("90");
    expect(filterText("EU")).toBe("EU");
  });
});
