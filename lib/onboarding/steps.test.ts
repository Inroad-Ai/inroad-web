import { describe, expect, it } from "vitest";

import { isUntouched, resumeStep, stepFromUrl } from "./steps";

const draft = (over: Partial<Parameters<typeof resumeStep>[0]> = {}) => ({
  step: 1,
  journey: null,
  about: "",
  confirmed: null,
  ...over,
});

describe("stepFromUrl", () => {
  it("keeps the step between 1 and 4", () => {
    expect(stepFromUrl(null)).toBe(1);
    expect(stepFromUrl("0")).toBe(1);
    expect(stepFromUrl("abc")).toBe(1);
    expect(stepFromUrl("3")).toBe(3);
    expect(stepFromUrl("5")).toBe(4);
    expect(stepFromUrl("2.7")).toBe(2);
  });
});

describe("resumeStep", () => {
  it("keeps steps 1 and 2", () => {
    expect(resumeStep(draft({ step: 1 }))).toEqual({ step: 1, reread: false });
    expect(resumeStep(draft({ step: 2 }))).toEqual({ step: 2, reread: false });
  });

  it("clamps old step 5 to 4", () => {
    const old = draft({ step: 5, journey: "founder", about: "I run a shop", confirmed: {} });
    expect(resumeStep(old)).toEqual({ step: 4, reread: false });
  });

  it("sends step 4 with no journey back to the pick", () => {
    expect(resumeStep(draft({ step: 4, about: "x", confirmed: {} }))).toEqual({
      step: 3,
      reread: false,
    });
  });

  it("reads the answers again when nothing was confirmed but they were written", () => {
    expect(resumeStep(draft({ step: 3, about: "I design apps" }))).toEqual({
      step: 3,
      reread: true,
    });
    expect(resumeStep(draft({ step: 4, journey: "explore", about: "I design apps" }))).toEqual({
      step: 4,
      reread: true,
    });
  });

  it("goes back to step 2 with nothing confirmed and nothing written", () => {
    expect(resumeStep(draft({ step: 3, about: "  " }))).toEqual({ step: 2, reread: false });
    expect(resumeStep(draft({ step: 5, journey: "job_seeker" }))).toEqual({
      step: 2,
      reread: false,
    });
  });

  it("treats a broken step as step 1", () => {
    expect(resumeStep(draft({ step: Number.NaN }))).toEqual({ step: 1, reread: false });
  });
});

describe("isUntouched", () => {
  const lookedUp = { step: 1, journey: null, goal: "", rows: [{ source: "github" }] };

  it("is true with no draft, or one only the lookup filled", () => {
    expect(isUntouched(null)).toBe(true);
    expect(isUntouched(lookedUp)).toBe(true);
  });

  it("is false once the person saved anything", () => {
    expect(isUntouched({ ...lookedUp, step: 2 })).toBe(false);
    expect(isUntouched({ ...lookedUp, rows: [{ source: "told" }] })).toBe(false);
    expect(isUntouched({ ...lookedUp, resume: { skills: [] } })).toBe(false);
  });
});
