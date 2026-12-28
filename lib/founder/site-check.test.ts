import { describe, expect, it } from "vitest";

import type { SiteCheck } from "./reports-api";
import { siteStats } from "./site-check";

const done: SiteCheck = {
  status: "done",
  seconds: 1,
  safety: [
    { label: "https", passed: true },
    { label: "framing", passed: false },
  ],
  pages: [
    { url: "https://example.com/", readable: true },
    { url: "https://example.com/a", readable: false, problem: "The page does not open" },
  ],
};

describe("siteStats", () => {
  it("turns a check into three rings", () => {
    const [speed, safe, ai] = siteStats(done, false);
    expect([speed?.value, speed?.share]).toEqual(["1 second", 1]);
    expect([safe?.value, safe?.problems]).toEqual(["1 of 2 checks pass", ["Not done: framing"]]);
    expect([ai?.value, ai?.share]).toEqual(["1 of 2 pages", 0.5]);
  });

  it("says why there is no number", () => {
    expect(siteStats(null, false)[0]?.value).toBe("Checking");
    expect(siteStats(null, true)[0]?.value).toBe("Could not check");
    expect(siteStats({ status: "unreachable" }, false)[0]?.value).toBe("Your site did not open");
  });
});
