import { describe, expect, it } from "vitest";

import { jobHomeStep } from "./home";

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
