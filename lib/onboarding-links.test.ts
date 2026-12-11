import { describe, expect, it } from "vitest";

import { detectLink } from "./onboarding-links";

describe("detectLink", () => {
  it.each([
    ["https://github.com/ayesha", "github"],
    ["linkedin.com/in/ayesha", "linkedin"],
    ["https://www.youtube.com/@ayesha", "youtube"],
    ["twitter.com/ayesha", "x"],
    ["threads.net/@ayesha", "threads"],
    ["ayesha.test", "website"],
  ])("reads %s as %s", (raw, key) => {
    expect(detectLink(raw)?.key).toBe(key);
  });

  it("rejects text that is not a link", () => {
    expect(detectLink("hello")).toBeNull();
    expect(detectLink("  ")).toBeNull();
  });
});
