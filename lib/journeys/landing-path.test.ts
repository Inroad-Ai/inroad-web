import { describe, expect, it } from "vitest";

import { landingPathHref, parseLandingPath } from "./landing-path";

describe("parseLandingPath", () => {
  it("accepts each of the four offered paths", () => {
    for (const id of ["job_seeker", "founder", "explore", "meet_people"]) {
      expect(parseLandingPath(id)).toBe(id);
    }
  });

  it("rejects the catch-all path, unknown text and non-strings", () => {
    expect(parseLandingPath("general")).toBeNull();
    expect(parseLandingPath("Founder")).toBeNull();
    expect(parseLandingPath("<script>")).toBeNull();
    expect(parseLandingPath("")).toBeNull();
    expect(parseLandingPath(undefined)).toBeNull();
    expect(parseLandingPath(["founder"])).toBeNull();
  });
});

describe("landingPathHref", () => {
  it("round-trips through parseLandingPath", () => {
    const query = landingPathHref("meet_people").split("?path=")[1];
    expect(parseLandingPath(query)).toBe("meet_people");
  });
});
