import { describe, expect, it } from "vitest";

import type { MatchRunResult } from "@/lib/types";

import {
  activeRunIds,
  isMissingProfile,
  mergeRuns,
  runFromResult,
  type MatchRun,
} from "./match-run";

function result(id: string, overrides: Partial<MatchRunResult> = {}): MatchRunResult {
  return {
    id,
    status: "completed",
    error: null,
    error_code: null,
    created_at: "2026-11-30T10:00:00Z",
    started_at: null,
    finished_at: null,
    matched_company_ids: ["c1"],
    researched_company_ids: [],
    ...overrides,
  };
}

function run(id: string, startedAt: number, overrides: Partial<MatchRun> = {}): MatchRun {
  return { ...runFromResult(result(id)), startedAt, ...overrides };
}

describe("runFromResult", () => {
  it("starts at started_at, else created_at", () => {
    expect(runFromResult(result("a")).startedAt).toBe(Date.parse("2026-11-30T10:00:00Z"));
    expect(runFromResult(result("a", { started_at: "2026-11-30T10:00:05Z" })).startedAt).toBe(
      Date.parse("2026-11-30T10:00:05Z"),
    );
  });

  it("defaults the optional counts", () => {
    expect(runFromResult(result("a"))).toMatchObject({
      checked: 0,
      leftOut: [],
      notes: [],
      suggestions: [],
      timedOut: false,
      matchedCompanyIds: ["c1"],
    });
  });
});

describe("mergeRuns", () => {
  it("keeps the local copy of a run both sides know", () => {
    const local = [run("a", 100, { status: "running" })];
    const remote = [run("a", 100, { status: "completed" })];
    expect(mergeRuns(local, remote)[0].status).toBe("running");
  });

  it("adds history and sorts newest first", () => {
    const merged = mergeRuns([run("new", 300)], [run("old", 100), run("mid", 200)]);
    expect(merged.map((item) => item.id)).toEqual(["new", "mid", "old"]);
  });

  it("keeps local-only failures", () => {
    expect(mergeRuns([run("local-1", 500, { status: "failed" })], []).map((r) => r.id)).toEqual([
      "local-1",
    ]);
  });
});

describe("activeRunIds", () => {
  it("lists running history runs this page is not following yet", () => {
    const remote = [
      run("a", 1, { status: "running" }),
      run("b", 2, { status: "pending" }),
      run("c", 3, { status: "completed" }),
      run("d", 4, { status: "running" }),
    ];
    expect(activeRunIds(remote, [run("d", 4)])).toEqual(["a", "b"]);
  });
});

describe("isMissingProfile", () => {
  it("matches the API's profile_not_found code", () => {
    expect(isMissingProfile({ code: "profile_not_found", status: 404 })).toBe(true);
  });

  it("ignores other errors", () => {
    expect(isMissingProfile({ code: "rate_limited" })).toBe(false);
    expect(isMissingProfile(new Error("No profile yet for this account"))).toBe(false);
    expect(isMissingProfile(null)).toBe(false);
  });
});
