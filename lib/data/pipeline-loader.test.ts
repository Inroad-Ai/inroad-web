import { describe, expect, it } from "vitest";

import { loaderState, pipelineTagline, toLoaderStep, toLoaderSteps } from "./pipeline-loader";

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

describe("pipelineTagline", () => {
  it("names the current step out of the total when one is running", () => {
    const line = pipelineTagline([
      { label: "a", state: "done" },
      { label: "b", state: "running" },
      { label: "c", state: "pending" },
    ]);
    expect(line).toBe("Step 2 of 3. We are telling you each step as it happens.");
  });

  it("says every step is done when all are done", () => {
    expect(pipelineTagline([{ label: "a", state: "done" }])).toBe("Every step is done.");
  });

  it("falls back to a soft line when there are no steps yet", () => {
    expect(pipelineTagline([])).toBe("Just getting started.");
  });
});
