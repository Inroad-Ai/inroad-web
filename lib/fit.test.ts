import { describe, expect, it } from "vitest";

import { fitTag, progressFromStatus } from "./fit";

describe("fitTag", () => {
  it("labels the three bands", () => {
    expect(fitTag(90)).toEqual({ label: "Strong fit", tone: "green" });
    expect(fitTag(75)?.label).toBe("Strong fit");
    expect(fitTag(74)).toEqual({ label: "Good fit", tone: "blue" });
    expect(fitTag(55)?.label).toBe("Good fit");
    expect(fitTag(54)).toEqual({ label: "Worth exploring", tone: "" });
    expect(fitTag(0)?.label).toBe("Worth exploring");
  });

  it("shows no tag for an unscored company", () => {
    expect(fitTag(null)).toBeNull();
    expect(fitTag(undefined)).toBeNull();
  });
});

describe("progressFromStatus", () => {
  it("maps the research status to what the row shows", () => {
    expect(progressFromStatus("complete")).toBe("done");
    expect(progressFromStatus("failed")).toBe("failed");
    expect(progressFromStatus("queued")).toBe("running");
    expect(progressFromStatus("running")).toBe("running");
    expect(progressFromStatus(null)).toBe("running");
  });
});
