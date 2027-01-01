import { describe, expect, it } from "vitest";

import type { ExploreFeedMove, ExploreMove } from "@/lib/data/explore";

import { companyOf, dayOf, homeNews, newsLine } from "./news";

const move = (id: string, daysAgo: number): ExploreMove => ({
  id,
  daysAgo,
  kind: "Funding",
  text: `Example ${id} raised money`,
  source: "public",
  sourceName: "gdelt",
});
const fed = (id: string, industrySlug: string): ExploreFeedMove => ({
  ...move(id, 1),
  industrySlug,
  industryName: industrySlug,
});

describe("dayOf", () => {
  it("names the last two days and dates the rest", () => {
    const now = new Date("2026-12-31T12:00:00Z");
    expect([0, 1, 9].map((d) => dayOf(d, now))).toEqual(["Today", "Yesterday", "22 Dec"]);
  });

  it("gives the same date late in the evening, wherever the reader is", () => {
    expect(dayOf(2, new Date("2026-12-31T23:30:00Z"))).toBe("29 Dec");
    expect(dayOf(2, new Date("2026-12-31T00:30:00Z"))).toBe("29 Dec");
  });
});

describe("companyOf", () => {
  it("reads the name before the verb, else the site", () => {
    expect(companyOf({ text: "Example Grid, Inc. raised $2M" })).toBe("Example Grid, Inc.");
    expect(companyOf({ text: "New plant opens", domain: "www.example.com" })).toBe("example.com");
    expect(companyOf({ text: "New plant opens" })).toBe("");
  });
});

describe("newsLine", () => {
  it("counts this week only", () => {
    expect(newsLine("Climate tech", [move("a", 0), move("b", 6), move("c", 7)])).toBe(
      "2 new stories in Climate tech this week.",
    );
    expect(newsLine("Climate tech", [move("a", 0)])).toBe("1 new story in Climate tech this week.");
  });

  it("never reads as a dead end", () => {
    expect(newsLine("Climate tech", [move("a", 20)])).toBe(
      "Nothing new in Climate tech this week. The last 30 days are below.",
    );
    expect(newsLine("Climate tech", [])).toBe("No news in Climate tech in the last 30 days.");
    expect(newsLine("Climate tech", null)).toBe("Reading the news in Climate tech.");
  });
});

describe("homeNews", () => {
  const goal = { slug: "climate", name: "Climate tech" };

  it("shows each story once, what the person follows first", () => {
    const news = homeNews(goal, [move("a", 1), move("b", 2)], {
      items: [fed("a", "climate"), fed("x", "health")],
      newest: [fed("x", "health"), fed("b", "climate"), fed("y", "health")],
    });
    expect(news.followed.map((m) => m.id)).toEqual(["a", "x"]);
    expect(news.goal.map((m) => m.id)).toEqual(["b"]);
    expect(news.goal[0].industryName).toBe("Climate tech");
    expect(news.newest.map((m) => m.id)).toEqual(["y"]);
  });

  it("works with no goal industry", () => {
    const news = homeNews(undefined, [move("a", 1)], { items: [], newest: [fed("b", "climate")] });
    expect(news.goal).toEqual([]);
    expect(news.newest.map((m) => m.id)).toEqual(["b"]);
  });
});
