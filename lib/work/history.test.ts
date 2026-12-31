import { describe, expect, it } from "vitest";

import type { WorkHistoryItem, WorkStats } from "@/lib/api-client/client";

import {
  foundLinks,
  isNarrowed,
  itemTook,
  lastRunText,
  openWork,
  spanText,
  tookText,
  workBars,
  workQueryFrom,
  workQueryText,
  workTotals,
} from "./history";

const item = (change: Partial<WorkHistoryItem> = {}): WorkHistoryItem => ({
  id: "1",
  kind: "people_search",
  status: "completed",
  started_at: "2026-12-28T10:00:00Z",
  finished_at: "2026-12-28T10:02:00Z",
  first_found: [],
  ...change,
});

const days = (count: number): WorkStats["days"] =>
  Array.from({ length: count }, (_, i) => ({
    day: new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10),
    completed: 1,
    failed: i === 0 ? 1 : 0,
    found: i,
  }));

describe("the address", () => {
  it("keeps what was picked and drops what was not", () => {
    const text = "range=7&q=soil&kind=draft&result=failed&from=2026-12-01&to=2026-12-03&page=2";
    expect(workQueryText(workQueryFrom(new URLSearchParams(text)))).toBe(text);
    expect(workQueryText(workQueryFrom(new URLSearchParams("")))).toBe("");
  });

  it("ignores values that make no sense", () => {
    const query = workQueryFrom(
      new URLSearchParams(
        "range=9999&kind=toString&result=running&from=soon&to=2026-12-03&page=-4",
      ),
    );
    expect(query).toEqual({
      days: 30,
      q: "",
      kind: "",
      outcome: "",
      from: "",
      to: "",
      page: 1,
    });
    expect(isNarrowed(query)).toBe(false);
    expect(isNarrowed({ ...query, q: "  " })).toBe(false);
    expect(isNarrowed({ ...query, from: "2026-12-01" })).toBe(true);
  });

  it("reads one day as a span of one", () => {
    expect(workQueryFrom(new URLSearchParams("from=2026-12-01")).to).toBe("2026-12-01");
  });
});

describe("words for time", () => {
  it("says how long it took", () => {
    expect(tookText(0.2)).toBe("1 sec");
    expect(tookText(100)).toBe("2 min");
    expect(tookText(3600)).toBe("1 hr");
    expect(tookText(3900)).toBe("1 hr 5 min");
    expect(itemTook(item())).toBe("2 min");
    expect(itemTook(item({ finished_at: null }))).toBeNull();
    expect(itemTook(item({ finished_at: "2026-12-28T09:00:00Z" }))).toBeNull();
  });

  it("names a day or a span", () => {
    expect(spanText("2026-12-01", "2026-12-01")).toBe("1 Dec");
    expect(spanText("2026-12-01", "2026-12-03")).toBe("1 Dec to 3 Dec");
  });
});

describe("bars", () => {
  it("draws a bar a day when there is room", () => {
    expect(workBars(days(7), 13)).toHaveLength(7);
  });

  it("joins days when there is not, and loses none", () => {
    const bars = workBars(days(30), 13);
    expect(bars).toHaveLength(10);
    expect(bars[9].to).toBe("2026-12-30");
    expect(bars.reduce((n, b) => n + b.completed, 0)).toBe(30);
    expect(bars[0].failed).toBe(1);
    const uneven = workBars(days(8), 3);
    expect(uneven.map((b) => b.label)).toEqual([
      "1 Dec to 2 Dec",
      "3 Dec to 5 Dec",
      "6 Dec to 8 Dec",
    ]);
  });
});

describe("totals and results", () => {
  const stats: WorkStats = {
    completed: 4,
    failed: 1,
    typical_seconds: 95,
    days: [],
    kinds: [
      { kind: "people_search", runs: 3, found: 18 },
      { kind: "contact_search", runs: 2, found: 5 },
    ],
  };

  it("counts only what the main search found", () => {
    expect(workTotals(stats, "meet_people")).toEqual({
      finished: 4,
      failed: 1,
      found: 18,
      foundLabel: "People found",
      usual: "2 min",
    });
    expect(workTotals({ ...stats, typical_seconds: null }, "general")).toMatchObject({
      foundLabel: null,
      usual: null,
    });
  });

  it("links each one found and counts the rest", () => {
    const found = item({
      found: 15,
      first_found: [{ name: "Ana", person_id: "p1" }, { name: "Acme" }],
    });
    expect(foundLinks(found)).toEqual({
      shown: [
        { name: "Ana", href: "/contacts/p1" },
        { name: "Acme", href: null },
      ],
      more: 13,
    });
    expect(foundLinks(item({ found: 3 }))).toEqual({ shown: [], more: 0 });
  });

  it("offers a next step only when there is something to see", () => {
    expect(openWork(item({ found: 2 }))).toEqual({ href: "/contacts", label: "See your people" });
    expect(openWork(item({ found: 0 }))).toBeNull();
    expect(openWork(item({ status: "failed" }))).toBeNull();
    expect(openWork(item({ kind: "company_research" }))).toBeNull();
  });

  it("says how the last main search ended", () => {
    const now = new Date().toISOString();
    const draft = item({ kind: "draft", finished_at: now });
    const search = item({ found: 4, finished_at: now });
    expect(lastRunText([draft, search])).toBe("The last one finished just now: 4 people found.");
    expect(lastRunText([item({ status: "failed", finished_at: now })])).toBe(
      "The last search did not finish, just now.",
    );
    expect(lastRunText([])).toBe("Searches show here while they work, with what they find.");
  });
});
