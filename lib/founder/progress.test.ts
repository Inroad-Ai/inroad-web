import { describe, expect, it } from "vitest";

import { searchSteps } from "./progress";

describe("searchSteps", () => {
  it("shows each stage once: what it found when done, working while it runs", () => {
    const steps = searchSteps([
      { stage: "competitors", state: "started", label: "Looking for products like yours" },
      {
        stage: "competitors",
        state: "done",
        label: "Looking for products like yours",
        detail: "3 competitors found: A, B, C",
      },
      { stage: "customers", state: "started", label: "Gathering possible customers" },
    ]);
    expect(steps).toEqual([
      {
        stage: "competitors",
        label: "Looking for products like yours",
        state: "done",
        detail: "3 competitors found: A, B, C",
      },
      { stage: "customers", label: "Gathering possible customers", state: "running", detail: null },
    ]);
  });

  it("is empty before sourcing reports anything", () => {
    expect(searchSteps(undefined)).toEqual([]);
  });
});
