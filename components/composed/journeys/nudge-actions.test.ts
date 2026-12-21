import { describe, expect, it } from "vitest";

import { profileLinkFor } from "./nudge-actions";

describe("profileLinkFor", () => {
  it("points profile changes at the profile page", () => {
    expect(profileLinkFor("add_skills")).toEqual({ label: "Add skills", href: "/profile" });
  });

  it("has no link for the one-tap action", () => {
    expect(profileLinkFor("add_remote")).toBeNull();
  });
});
