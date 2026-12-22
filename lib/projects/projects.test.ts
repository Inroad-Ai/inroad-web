import { describe, expect, it } from "vitest";

import { newProject, planFor, progressOf, projectName, runAction } from "./projects";

const T0 = 1_000_000;

describe("projects", () => {
  it("names a project from the first words of the request", () => {
    expect(
      projectName("find 10 more companies like Ledgerline and the right person at each."),
    ).toBe("Find 10 more companies like Ledgerline and...");
  });

  it("starts running with the first step", () => {
    const p = newProject("find companies", "job_seeker", T0);
    const { steps, status } = progressOf(p, T0 + 1000);
    expect(status).toBe("running");
    expect(steps[0].state).toBe("running");
    expect(steps[1].state).toBe("pending");
  });

  it("moves to waiting for the person once every free step is done", () => {
    const p = newProject("find companies", "job_seeker", T0);
    const total = planFor("job_seeker").reduce((sum, s) => sum + s.seconds, 0);
    const { steps, status } = progressOf(p, T0 + (total + 1) * 1000);
    expect(status).toBe("waiting");
    expect(steps[steps.length - 1].state).toBe("waiting");
  });

  it("is done after the person approves", () => {
    const p = { ...newProject("find companies", "explore", T0), reviewedAt: T0 + 60_000 };
    expect(progressOf(p, T0 + 120_000).status).toBe("done");
  });

  it("does not move while paused", () => {
    const p = { ...newProject("find companies", "founder", T0), paused: true, pausedAt: T0 + 2000 };
    const early = progressOf(p, T0 + 3000);
    const late = progressOf(p, T0 + 600_000);
    expect(early.status).toBe("paused");
    expect(late.steps.map((s) => s.state)).toEqual(early.steps.map((s) => s.state));
  });

  it("offers the run page one button for where the project is", () => {
    expect(runAction("running", false)).toBe("pause");
    expect(runAction("running", true)).toBe("resume");
    expect(runAction("paused", true)).toBe("resume");
    expect(runAction("failed", false)).toBe("retry");
    expect(runAction("waiting", false)).toBeNull();
    expect(runAction("done", false)).toBeNull();
  });
});
