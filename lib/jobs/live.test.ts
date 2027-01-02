import { describe, expect, it } from "vitest";

import { askedFor, hadJobsBefore, jobsOf, railSteps, stripSteps } from "./live";

const running = { state: "running" as const, stage: "searching" as const, leftOut: [] };
const states = (search: Parameters<typeof railSteps>[0]) =>
  Object.fromEntries(railSteps(search).map((step) => [step.id, [step.state, step.count]]));

describe("jobsOf", () => {
  it("keeps the run's order and skips one the page has not read yet", () => {
    const rows = [{ id: "a" }, { id: "b" }, { id: "old" }];
    expect(jobsOf(rows, ["b", "late", "a"])).toEqual([{ id: "b" }, { id: "a" }]);
  });
});

describe("hadJobsBefore", () => {
  const started = "2027-01-01T10:00:00Z";
  it("counts only jobs saved before the search began", () => {
    expect(hadJobsBefore([{ created_at: "2027-01-01T10:00:09Z" }], started)).toBe(false);
    expect(hadJobsBefore([{ created_at: "2026-12-30T10:00:00Z" }], started)).toBe(true);
    expect(hadJobsBefore([], started)).toBe(false);
  });
});

describe("railSteps", () => {
  it("counts the jobs while they arrive", () => {
    expect(states({ ...running, found: ["a", "b"], read: [] })).toEqual({
      jobs: ["running", 2],
      read: ["pending", null],
      left: ["pending", null],
    });
  });

  it("goes on to reading the companies, then ends", () => {
    const leftOut = [{ name: null, count: 41, why: "listings are not open where you can work" }];
    const found = ["a", "b"];
    expect(states({ ...running, stage: "researching", found, read: ["a"], leftOut })).toMatchObject(
      { jobs: ["done", 2], read: ["running", 1], left: ["done", 41] },
    );
    expect(states({ state: "done", stage: "done", found, read: found, leftOut })).toMatchObject({
      jobs: ["done", 2],
      read: ["done", 2],
    });
  });

  it("says none once it has looked, not before", () => {
    const ended = {
      state: "done" as const,
      stage: "done" as const,
      found: [],
      read: [],
      leftOut: [],
    };
    expect(states(ended)).toEqual({ jobs: ["done", 0], read: ["done", 0], left: ["done", 0] });
  });

  it("does not say companies were read when the person stopped it first", () => {
    const stopped = { state: "done" as const, stage: "done" as const, stopped: true, leftOut: [] };
    expect(states({ ...stopped, found: ["a"], read: [] }).read).toEqual(["pending", null]);
  });
});

describe("stripSteps", () => {
  it("uses the steps the search reports", () => {
    const steps = [{ label: "Searching", state: "running" as const, detail: null }];
    expect(stripSteps({ ...running, steps })).toBe(steps);
  });

  it("says what it is doing from its stage when it reports none", () => {
    expect(stripSteps(running).map((step) => step.state)).toEqual(["running"]);
    expect(stripSteps({ ...running, stage: "researching" }).map((step) => step.state)).toEqual([
      "done",
      "running",
    ]);
  });
});

describe("askedFor", () => {
  const profile = {
    target_roles: ["Data Analyst", "Insight Analyst"],
    work_preference: ["hybrid" as const, "remote" as const],
    location: "Manchester",
    regions: [],
    skills: ["SQL", "Excel", "Python", "Tableau", "R"],
  };

  it("names the roles, the places and the first skills", () => {
    expect(askedFor(profile)).toEqual({
      roles: "Data Analyst and Insight Analyst",
      rest: "Remote or in Manchester · SQL, Excel, Python, Tableau",
    });
  });

  it("leaves out what the profile does not say", () => {
    const empty = { ...profile, target_roles: [], work_preference: [], skills: [] };
    expect(askedFor(empty)).toEqual({ roles: "", rest: "" });
  });
});
