import { describe, expect, it } from "vitest";

import type { FounderRun } from "@/lib/api-client/client";

import { ALL_SEARCHES, chosenSearch, forSearch, isNew, searchOptions, shownRun } from "./searches";

const NEW = "11111111-1111-4111-8111-111111111111";
const OLD = "22222222-2222-4222-8222-222222222222";

function run(): FounderRun {
  return {
    run_id: NEW,
    status: "completed",
    task: "all",
    created_at: "2026-12-23T10:00:00Z",
    product: { name: "Resend" },
    stats: { candidates: 0, olostep_credits: 0, llm_calls: 0 },
    notes: [],
    progress: [],
    searches: [
      {
        run_id: NEW,
        task: "all",
        finished_at: "2026-12-23T10:35:00Z",
        customers: 1,
        competitors: 1,
        investors: 0,
      },
      {
        run_id: OLD,
        task: "all",
        finished_at: "2026-12-21T09:05:00Z",
        customers: 2,
        competitors: 2,
        investors: 1,
      },
    ],
    customers: [
      { name: "Beta", rank: 1, found_in: [NEW] },
      { name: "Alpha", rank: 2, found_in: [OLD] },
      { name: "Gamma", rank: 3, found_in: [NEW, OLD] },
    ] as FounderRun["customers"],
    competitors: [
      { name: "Firecrawl", website: "https://firecrawl.dev", about: "", found_in: [NEW, OLD] },
      { name: "Oxylabs", website: "https://oxylabs.io", about: "", found_in: [OLD] },
    ],
    investors: [{ name: "Northwind", kind: "firm", backs: [], found_in: [OLD] }],
  } as FounderRun;
}

describe("forSearch", () => {
  it("keeps everything for all searches", () => {
    expect(forSearch(run(), ALL_SEARCHES)).toEqual(run());
  });

  it("keeps only what one search found, with the numbers unchanged", () => {
    const old = forSearch(run(), OLD);

    expect(old.customers?.map((c) => [c.name, c.rank])).toEqual([
      ["Alpha", 2],
      ["Gamma", 3],
    ]);
    expect(old.competitors?.map((c) => c.name)).toEqual(["Firecrawl", "Oxylabs"]);
    expect(old.investors?.map((i) => i.name)).toEqual(["Northwind"]);
    expect(forSearch(run(), NEW).investors).toEqual([]);
  });
});

describe("chosenSearch", () => {
  it("falls back to all searches for a search the run no longer has", () => {
    expect(chosenSearch(run(), OLD)).toBe(OLD);
    expect(chosenSearch(run(), "gone")).toBe(ALL_SEARCHES);
    expect(chosenSearch(run(), null)).toBe(ALL_SEARCHES);
  });
});

describe("isNew", () => {
  it("marks what the newest search found first", () => {
    const [beta, alpha, gamma] = run().customers ?? [];

    expect(isNew(beta, run())).toBe(true);
    expect(isNew(alpha, run())).toBe(false);
    // Found again by the newest search, but first by the older one.
    expect(isNew(gamma, run())).toBe(false);
  });

  it("marks nothing after a single search", () => {
    const single = { ...run(), searches: run().searches?.slice(0, 1) };

    expect(isNew({ found_in: [NEW] }, single)).toBe(false);
  });
});

describe("searchOptions", () => {
  it("lists all searches, then each one newest first", () => {
    expect(searchOptions(run(), "UTC").map((o) => o.label)).toEqual([
      "All searches (3 leads)",
      "Latest search of 23 Dec, 10:35 (1 lead found)",
      "Search of 21 Dec, 09:05 (2 leads found)",
    ]);
  });
});

it("counts what the page lists", () => {
  expect(searchOptions(run(), "UTC", "competitors").map((o) => o.label)).toEqual([
    "All searches (2 competitors)",
    "Latest search of 23 Dec, 10:35 (1 competitor found)",
    "Search of 21 Dec, 09:05 (2 competitors found)",
  ]);
});

it("says what a search for one thing found", () => {
  const some = run();
  const [first, second] = some.searches ?? [];
  const searches = [
    { ...first, task: "competitors" as const, customers: 0, competitors: 3 },
    { ...second, task: "check" as const, customers: 1 },
  ];
  expect(searchOptions({ ...some, searches }, "UTC").map((o) => o.label)).toEqual([
    "All searches (3 leads)",
    "Latest search of 23 Dec, 10:35 (3 competitors found)",
    "Search of 21 Dec, 09:05 (1 company checked and kept)",
  ]);
});

describe("shownRun", () => {
  it("shows a finished search as it is", () => {
    expect(shownRun(run())).toEqual(run());
  });

  it("keeps the last finished search on screen while a new one runs", () => {
    const pending = { ...run(), run_id: "33333333-3333-4333-8333-333333333333", status: "pending" };

    const shown = shownRun(pending as FounderRun);

    expect(shown?.run_id).toBe(NEW);
    expect(shown?.status).toBe("completed");
    expect(shown?.finished_at).toBe("2026-12-23T10:35:00Z");
    expect(shown?.customers).toHaveLength(3);
  });

  it("has nothing to show before the first search finishes", () => {
    expect(shownRun({ ...run(), status: "failed", searches: [] })).toBeNull();
  });
});
