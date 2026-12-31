import { describe, expect, it } from "vitest";

import {
  clockText,
  loaderProgress,
  loaderState,
  pipelineTagline,
  toLoaderStep,
  toLoaderSteps,
} from "./pipeline-loader";

describe("loaderState", () => {
  it("maps known server strings to loader states", () => {
    expect(loaderState("running")).toBe("running");
    expect(loaderState("Done")).toBe("done");
    expect(loaderState("completed")).toBe("done");
    expect(loaderState("Failed ")).toBe("failed");
    expect(loaderState("queued")).toBe("pending");
  });

  it("treats anything unknown as pending so no row disappears", () => {
    expect(loaderState(undefined)).toBe("pending");
    expect(loaderState(42)).toBe("pending");
    expect(loaderState("rainbow")).toBe("pending");
  });
});

describe("toLoaderStep", () => {
  it("passes label and detail through when they are strings", () => {
    const step = toLoaderStep(
      { label: "Looking for people", detail: "On their site", state: "running" },
      2,
    );
    expect(step).toEqual({
      key: "2-Looking for people",
      label: "Looking for people",
      detail: "On their site",
      state: "running",
    });
  });

  it("falls back to a numbered label when the server left it blank", () => {
    const step = toLoaderStep({ state: "done" }, 0);
    expect(step.label).toBe("Step 1");
    expect(step.state).toBe("done");
    expect(step.detail).toBeUndefined();
  });
});

describe("toLoaderSteps", () => {
  it("accepts null and returns an empty list", () => {
    expect(toLoaderSteps(null)).toEqual([]);
    expect(toLoaderSteps(undefined)).toEqual([]);
  });

  it("maps every step in order", () => {
    const steps = toLoaderSteps([
      { label: "a", state: "done" },
      { label: "b", state: "running" },
    ]);
    expect(steps.map((s) => s.state)).toEqual(["done", "running"]);
  });
});

describe("loaderProgress", () => {
  const step = (label: string, state: "pending" | "running" | "done" | "failed") => ({
    label,
    state,
  });
  it("counts out of the total only when the steps to come are known", () => {
    expect(
      loaderProgress([step("a", "done"), step("b", "running"), step("c", "pending")]).text,
    ).toBe("Step 2 of 3");
    expect(loaderProgress([step("a", "done"), step("b", "running")]).text).toBe("1 step done");
    expect(loaderProgress([step("a", "running")]).text).toBe("");
  });
  it("names the last running step, the smaller one a search reports", () => {
    const { current } = loaderProgress([step("Searching", "running"), step("Reading", "running")]);
    expect(current?.label).toBe("Reading");
  });
  it("is working before the first step and between two when told so", () => {
    expect(loaderProgress([]).working).toBe(true);
    expect(loaderProgress([step("a", "done")]).working).toBe(false);
    expect(loaderProgress([step("a", "done")], true).state).toBe("running");
  });
  it("is not done when a step failed", () => {
    expect(loaderProgress([step("a", "done"), step("b", "failed")]).state).toBe("failed");
    expect(loaderProgress([step("a", "failed"), step("b", "pending")]).working).toBe(false);
  });
});

describe("clockText", () => {
  it("pads the seconds", () => {
    expect(clockText(65)).toBe("1:05");
    expect(clockText(0)).toBe("0:00");
  });
});

describe("pipelineTagline", () => {
  it("leaves the count to the loader while a step is running", () => {
    const line = pipelineTagline([
      { label: "a", state: "done" },
      { label: "b", state: "running" },
      { label: "c", state: "pending" },
    ]);
    expect(line).toBe("You see each step as it happens.");
  });

  it("says every step is done when all are done", () => {
    expect(pipelineTagline([{ label: "a", state: "done" }])).toBe("Every step is done.");
  });

  it("falls back to a soft line when there are no steps yet", () => {
    expect(pipelineTagline([])).toBe("Just getting started.");
  });
});
