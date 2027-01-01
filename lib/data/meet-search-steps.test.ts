import { describe, expect, it } from "vitest";

import type { MeetPeopleRun } from "@/lib/api-client/meet-people";

import { pagesRead, searchParts } from "./meet-search-steps";

const named = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  source_url: "https://conf.example.com/speakers",
  open_to_talk: false,
  checked: false,
  ...extra,
});

const run = (extra: Record<string, unknown>) =>
  ({ run_id: "r", status: "running", ...extra }) as unknown as MeetPeopleRun;

const states = (given: MeetPeopleRun | null) =>
  Object.fromEntries(searchParts(given).map((part) => [part.id, part.state]));

describe("searchParts", () => {
  it("looks for people first, before the search has a run", () => {
    expect(states(null)).toEqual({
      people: "running",
      reasons: "pending",
      emails: "pending",
      pages: "pending",
      goal: "done",
    });
    expect(searchParts(null).every((part) => part.count === null)).toBe(true);
  });

  it("counts people, reasons and pages as they arrive", () => {
    const parts = searchParts(
      run({
        step: "wait",
        progress: [
          { stage: "read", state: "running", label: "Reading", counts: { pages_read: 12 } },
        ],
        preview: [named("Ada", { shared: "You both live in Berlin" }), named("Bo")],
      }),
    );
    expect(parts.map((part) => [part.id, part.state, part.count])).toEqual([
      ["people", "running", 2],
      ["reasons", "running", 1],
      ["emails", "pending", null],
      ["pages", "running", 12],
      ["goal", "done", null],
    ]);
  });

  it("looks for emails once everyone is checked", () => {
    expect(states(run({ step: "score" }))).toMatchObject({ reasons: "running", pages: "done" });
    expect(states(run({ step: "find_emails" }))).toMatchObject({
      people: "done",
      reasons: "done",
      emails: "running",
    });
    expect(states(run({ step: "save" })).emails).toBe("done");
  });
});

describe("pagesRead", () => {
  it("takes the highest number any step gave", () => {
    expect(pagesRead(null)).toBe(0);
    const progress = [{ counts: { pages_read: 3 } }, { counts: { pages_read: 9 } }, {}];
    expect(pagesRead(run({ progress, counts: { pages_read: 4 } }))).toBe(9);
  });
});
