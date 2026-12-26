import { describe, expect, it } from "vitest";

import { journeyAvailable } from "./features";

describe("journeyAvailable", () => {
  it("offers the four pipelines", () => {
    for (const id of ["founder", "job_seeker", "meet_people", "explore"]) {
      expect(journeyAvailable(id)).toBe(true);
    }
  });

  it("no longer offers Something else", () => {
    expect(journeyAvailable("general")).toBe(false);
  });
});
