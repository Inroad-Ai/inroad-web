import { describe, expect, it } from "vitest";

import type { DiscoverQuery } from "@/lib/api-client/client";

import { cardForRoles, filterText, groupQueries } from "./discover-queries";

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

describe("cardForRoles", () => {
  const cards: DiscoverQuery[] = [
    {
      slug: "backend-eu",
      label: "Backend",
      category: "role",
      filters: { role_keyword: ["backend", "java"] },
    },
    { slug: "ml-uk", label: "ML", category: "role", filters: { role_keyword: "machine learning" } },
    { slug: "funded", label: "Funded", category: "signal", filters: { role_keyword: "backend" } },
  ];

  it("matches a target role to a role card, list or single keyword", () => {
    expect(cardForRoles(cards, ["Java Developer"])?.slug).toBe("backend-eu");
    expect(cardForRoles(cards, ["Machine Learning Engineer"])?.slug).toBe("ml-uk");
  });

  it("ignores other categories and returns null when nothing fits", () => {
    expect(cardForRoles(cards, ["Pastry Chef"])).toBeNull();
    expect(cardForRoles(cards, [])).toBeNull();
  });
});
