import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { couldFitTitle, notesFor, splitRun, whyExplore, wholeSearch } from "./more";

const customer = (name: string, over: Partial<FounderCustomer> = {}): FounderCustomer =>
  ({
    kind: "company",
    name,
    url: `https://${name.toLowerCase()}.example`,
    why: "",
    rank: 1,
    proof: [],
    ...over,
  }) as FounderCustomer;

const run = (over: Partial<FounderRun> = {}): FounderRun =>
  ({
    run_id: "new",
    status: "completed",
    task: "all",
    customers: [],
    searches: [{ run_id: "old", finished_at: "2026-12-23T10:35:00Z" }],
    ...over,
  }) as FounderRun;

describe("splitRun", () => {
  it("takes the companies nobody read out of the list", () => {
    const split = splitRun(
      run({
        customers: [
          customer("Acme"),
          customer("Globex", { checked: false }),
          customer("Beta", { checked: false, checking: true }),
          customer("Old", { checked: true }),
        ],
      }),
    );
    expect(split.customers?.map((c) => c.name)).toEqual(["Acme", "Beta", "Old"]);
    expect(split.couldFit?.map((c) => c.name)).toEqual(["Globex"]);
  });
});

describe("wholeSearch", () => {
  it("keeps the finished list while a search for one thing runs or after it failed", () => {
    for (const status of ["running", "failed"] as const) {
      const whole = wholeSearch(run({ status, task: "competitors" }));
      expect([whole?.status, whole?.run_id]).toEqual(["completed", "old"]);
    }
  });

  it("leaves a full search and no search as they are", () => {
    expect(wholeSearch(run({ status: "running" }))?.status).toBe("running");
    expect(wholeSearch(null)).toBeNull();
  });
});

describe("whyExplore", () => {
  it("says the best thing it was found for", () => {
    const proof = [{ quote: "We train 40 engineers", url: "u" }];
    const found_with = [{ source: "web_search", query: "docker training" }];
    expect(whyExplore(customer("A", { why: "Hiring for Docker", proof }))).toBe(
      "Hiring for Docker",
    );
    expect(whyExplore(customer("A", { proof, found_with }))).toBe("We train 40 engineers");
    expect(whyExplore(customer("A", { found_with }))).toBe(
      'Came up when we searched for "docker training"',
    );
    expect(whyExplore(customer("A", { found_by: ["job_posts"] }))).toBe("Found through Job posts");
    expect(whyExplore(customer("A"))).toBe("Came up in a search for customers like yours");
  });
});

describe("notesFor", () => {
  it("never shows the old line about customers not checked", () => {
    const notes = ["4 customers were not checked, so they come last.", "Hunter is not connected."];
    expect(notesFor(run({ notes }), "customers")).toEqual(["Hunter is not connected."]);
  });

  it("keeps a note on the list its search was for", () => {
    const only = run({ task: "investors", notes: ["No new investor."] });
    expect(notesFor(only, "investors")).toEqual(["No new investor."]);
    expect(notesFor(only, "customers")).toEqual([]);
    expect(notesFor(only, "competitors")).toEqual([]);
  });
});

it("counts in words", () => {
  expect(couldFitTitle(1)).toBe("1 more company could fit");
  expect(couldFitTitle(12)).toBe("12 more companies could fit");
});
