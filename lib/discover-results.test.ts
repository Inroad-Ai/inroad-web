import { describe, expect, it } from "vitest";

import type { DiscoverResultItem } from "@/lib/api-client/client";

import {
  NO_FILTERS,
  agoText,
  applyFilters,
  daysSince,
  dropSuggestions,
  hasFilters,
  mergeLive,
} from "./discover-results";

const NOW = new Date("2026-05-20T12:00:00Z");

function item(domain: string, fields: Partial<DiscoverResultItem> = {}): DiscoverResultItem {
  return {
    domain,
    signal_id: domain,
    signal_type: "job_posting",
    title: "Engineer",
    url: `https://${domain}/job`,
    excerpt: null,
    score: 0.5,
    reasons: [],
    signal_count: 1,
    matched_skills: [],
    ...fields,
  } as DiscoverResultItem;
}

describe("dates", () => {
  it("counts whole days and never goes negative", () => {
    expect(daysSince("2026-05-17", NOW)).toBe(3);
    expect(daysSince("2026-05-25", NOW)).toBe(0);
    expect(daysSince(null, NOW)).toBeNull();
    expect(daysSince("soon", NOW)).toBeNull();
  });

  it("words them plainly", () => {
    expect(agoText("2026-05-20", NOW)).toBe("Today");
    expect(agoText("2026-05-19", NOW)).toBe("1 day ago");
    expect(agoText("2026-05-17", NOW)).toBe("3 days ago");
    expect(agoText(undefined, NOW)).toBeNull();
  });
});

describe("applyFilters", () => {
  const items = [
    item("a.example", {
      workplace_type: "remote",
      posting_city: "Berlin",
      seniority: "Senior",
      matched_skills: ["Java", "Docker"],
      posting_date: "2026-05-19",
      score: 0.4,
    }),
    item("b.example", {
      workplace_type: "onsite",
      posting_city: "Oslo",
      matched_skills: ["Java"],
      posting_date: "2026-05-10",
      score: 0.9,
    }),
    item("c.example", { score: 0.6 }),
  ];

  it("keeps everything and the order with no filters", () => {
    expect(applyFilters(items, NO_FILTERS, NOW).map((i) => i.domain)).toEqual([
      "a.example",
      "b.example",
      "c.example",
    ]);
  });

  it("filters by each field", () => {
    const names = (f: Partial<typeof NO_FILTERS>) =>
      applyFilters(items, { ...NO_FILTERS, ...f }, NOW).map((i) => i.domain);
    expect(names({ mode: "remote" })).toEqual(["a.example"]);
    expect(names({ location: "Oslo" })).toEqual(["b.example"]);
    expect(names({ seniority: "Senior" })).toEqual(["a.example"]);
    expect(names({ skills: ["Java"] })).toEqual(["a.example", "b.example"]);
    expect(names({ skills: ["Java", "Docker"] })).toEqual(["a.example"]);
    expect(names({ withinDays: 3 })).toEqual(["a.example"]);
  });

  it("sorts by fit or by newest", () => {
    const sorted = (sort: "fit" | "newest") =>
      applyFilters(items, { ...NO_FILTERS, sort }, NOW).map((i) => i.domain);
    expect(sorted("fit")).toEqual(["b.example", "c.example", "a.example"]);
    expect(sorted("newest")).toEqual(["a.example", "b.example", "c.example"]);
  });
});

describe("mergeLive", () => {
  it("adds only new companies and leaves existing rows in place", () => {
    const current = [item("a.example"), item("b.example")];
    const out = mergeLive(current, [item("B.example"), item("c.example"), item("c.example")]);
    expect(out.items.map((i) => i.domain)).toEqual(["a.example", "b.example", "c.example"]);
    expect(out.added.map((i) => i.domain)).toEqual(["c.example"]);
  });
});

describe("filter helpers", () => {
  it("knows when a filter is on", () => {
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters({ ...NO_FILTERS, skills: ["Java"] })).toBe(true);
    expect(hasFilters({ ...NO_FILTERS, sort: "fit" })).toBe(false);
  });

  it("suggests dropping each active filter", () => {
    const on = { ...NO_FILTERS, mode: "remote", withinDays: 3 };
    const out = dropSuggestions(on);
    expect(out.map((s) => s.label)).toEqual(["any work mode", "any date"]);
    expect(out[0].next.mode).toBeNull();
    expect(out[0].next.withinDays).toBe(3);
  });
});
