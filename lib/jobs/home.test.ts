import { describe, expect, it } from "vitest";

import { firstSearch, jobHomeStep, readyLine } from "./home";

describe("jobHomeStep", () => {
  it("puts written notes before a new job", () => {
    expect(jobHomeStep(2, { id: "a" })).toEqual({ label: "Read your notes", href: "/messages" });
    expect(jobHomeStep(1, null)?.label).toBe("Read your note");
  });

  it("opens the best job when no note waits", () => {
    expect(jobHomeStep(0, { id: "a" })?.href).toBe("/companies/a");
  });

  it("has no step when there is nothing yet", () => {
    expect(jobHomeStep(0, null)).toBeNull();
  });
});

describe("firstSearch", () => {
  const job = (stage: "researched" | "contacted") => ({ stage });

  it("has Home while the first search runs and after it ends", () => {
    const first = { jobs: [job("researched")], before: false };
    expect(firstSearch({ ...first, match: { state: "running" } })).toBe("searching");
    expect(firstSearch({ ...first, match: { state: "done" } })).toBe("ended");
  });

  it("gives Home back once a job is acted on, or when it found nothing", () => {
    const match = { state: "done" as const };
    const jobs = [job("researched"), job("contacted")];
    expect(firstSearch({ match, jobs, before: false })).toBeNull();
    expect(firstSearch({ match, jobs: [], before: false })).toBeNull();
  });

  it("never takes Home from someone who had jobs, or before that is known", () => {
    for (const before of [true, null]) {
      expect(firstSearch({ match: { state: "running" }, jobs: [], before })).toBeNull();
    }
  });
});

describe("readyLine", () => {
  it("says how many fit", () => {
    expect(readyLine(1)).toBe("One job fits you.");
    expect(readyLine(4)).toBe("4 jobs fit you. Start with the best one.");
  });
});
