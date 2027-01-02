import { describe, expect, it } from "vitest";

import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";

import { foundParts, pagesRead, searchParts } from "./meet-search-steps";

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
      emails: "pending",
      pages: "pending",
    });
    expect(searchParts(null).every((part) => part.count === null)).toBe(true);
  });

  it("counts people and pages as they arrive", () => {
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
      ["emails", "pending", null],
      ["pages", "running", 12],
    ]);
  });

  it("looks for emails once everyone is checked", () => {
    expect(states(run({ step: "score" }))).toMatchObject({ people: "running", pages: "done" });
    expect(states(run({ step: "find_emails" }))).toMatchObject({
      people: "done",
      emails: "running",
    });
    expect(states(run({ step: "save" })).emails).toBe("done");
  });
});

describe("foundParts", () => {
  const counts = (given: MeetPeopleRun | null, people: unknown[]) =>
    foundParts(given, people as MeetPerson[]).map((part) => part.count);

  it("counts the addresses that can be written to", () => {
    const people = [
      { email: "a@example.com" },
      { email: "b@example.com", email_status: "bounced" },
    ];
    expect(counts(run({ status: "done", counts: { pages_read: 64 } }), people)).toEqual([2, 1, 64]);
  });

  it("does not say no page was read when that was not counted", () => {
    expect(counts(null, [{}])).toEqual([1, 0, null]);
  });
});

describe("pagesRead", () => {
  it("takes the highest number any step gave", () => {
    expect(pagesRead(null)).toBe(0);
    const progress = [{ counts: { pages_read: 3 } }, { counts: { pages_read: 9 } }, {}];
    expect(pagesRead(run({ progress, counts: { pages_read: 4 } }))).toBe(9);
  });
});
