import { describe, expect, it } from "vitest";

import type { WorkItem } from "@/lib/api-client/client";

import { endKey, justFinished, newestEnd, withFinished } from "./finished";

const item = (change: Partial<WorkItem> = {}): WorkItem => ({
  id: "1",
  kind: "job_search",
  status: "completed",
  started_at: "2027-01-02T10:00:00Z",
  finished_at: "2027-01-02T10:02:00Z",
  ...change,
});

const work = (...finished: WorkItem[]) => ({ running: [], finished });

const before = (...finished: WorkItem[]) => ({
  seen: new Set(finished.map(endKey)),
  since: newestEnd(work(...finished)),
});

describe("justFinished", () => {
  it("says nothing on the first look", () => {
    expect(justFinished(work(item()), null)).toEqual([]);
  });

  it("gives what was not there before, a failed one too", () => {
    const old = item();
    const failed = item({
      id: "2",
      kind: "people_search",
      status: "failed",
      finished_at: "2027-01-02T10:05:00Z",
    });
    expect(justFinished(work(failed, old), before(old))).toEqual([failed]);
  });

  it("is silent about an older one that comes into the list when another leaves it", () => {
    const older = item({ id: "2", kind: "people_search", finished_at: "2027-01-02T09:00:00Z" });
    expect(justFinished(work(older), before(item()))).toEqual([]);
  });

  it("sees the same company researched again", () => {
    const first = item({ id: "research:a.example", kind: "company_research" });
    const again = { ...first, finished_at: "2027-01-02T11:00:00Z" };
    expect(justFinished(work(again), before(first))).toEqual([again]);
  });

  it("gives one of each kind, the newest, and no drafts", () => {
    const newest = item({ id: "research:a.example", kind: "company_research" });
    const older = item({ id: "research:b.example", kind: "company_research" });
    const draft = item({ id: "3", kind: "draft" });
    expect(justFinished(work(draft, newest, older), before())).toEqual([newest]);
  });
});

describe("withFinished", () => {
  it("replaces a notice of the same kind and keeps the others", () => {
    const people = item({ id: "2", kind: "people_search" });
    const newer = item({ id: "3" });
    expect(withFinished([item(), people], [newer])).toEqual([newer, people]);
  });
});
