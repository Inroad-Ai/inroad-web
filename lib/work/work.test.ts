import { describe, expect, it } from "vitest";

import type { WorkItem } from "@/lib/api-client/client";

import { workHref, workResult, workTitle } from "./work";

const item = (change: Partial<WorkItem>): WorkItem => ({
  id: "1",
  kind: "job_search",
  status: "completed",
  started_at: "2026-12-28T10:00:00Z",
  ...change,
});

describe("work lines", () => {
  it("says what is running and about whom", () => {
    expect(workTitle(item({ status: "running" }))).toBe("Finding jobs that fit you");
    expect(workTitle(item({ kind: "company_research", status: "running", about: "Stripe" }))).toBe(
      "Reading Stripe",
    );
    expect(workTitle(item({ kind: "draft", status: "running" }))).toBe("Writing a message");
    expect(workTitle(item({ kind: "product_read", about: "https://www.olostep.com/" }))).toBe(
      "Read olostep.com",
    );
  });

  it("says what came of it", () => {
    expect(workResult(item({ found: 1 }))).toBe("1 job added");
    expect(workResult(item({ found: 0 }))).toBe("Nothing new fit well enough");
    expect(workResult(item({ kind: "people_search", found: 4 }))).toBe("4 people found");
    expect(workResult(item({ kind: "contact_search", found: 0 }))).toBe(
      "Nobody is listed publicly",
    );
    expect(workResult(item({ status: "failed", error: "No email yet." }))).toBe("No email yet.");
    expect(workResult(item({ status: "failed" }))).toBe("It did not finish.");
  });

  it("says what a customer search for one thing was for", () => {
    const search = (task: WorkItem["task"], found: number) =>
      item({ kind: "customer_search", task, found });
    expect(
      workTitle(item({ kind: "customer_search", task: "competitors", status: "running" })),
    ).toBe("Looking for more competitors");
    expect(workTitle(search("investors", 1))).toBe("Search for more investors");
    expect(workResult(search("investors", 1))).toBe("1 investor found");
    expect(workResult(search("check", 0))).toBe("None of them fits");
    expect(workResult(search("check", 2))).toBe("2 companies joined your list");
    expect(workResult(search(null, 2))).toBe("2 customers found");
  });

  it("opens the result, and nothing when it is gone", () => {
    expect(workHref(item({ kind: "company_research", company_id: "c" }))).toBe("/companies/c");
    expect(workHref(item({ kind: "company_research" }))).toBeNull();
    expect(workHref(item({ kind: "draft", person_id: "p" }))).toBe("/messages/new?person=p");
  });
});
