import { describe, expect, it } from "vitest";

import { DISMISS_GAP, DISMISS_GAP_NOT_READY, SHOW_GAP, shouldShowNudge } from "./readiness-nudge";

const NOW = 1_800_000_000_000;

describe("shouldShowNudge", () => {
  it("never shows for a strong profile", () => {
    expect(shouldShowNudge("strong", {}, NOW)).toBe(false);
  });

  it("shows a profile that cannot search yet on every page until dismissed", () => {
    expect(shouldShowNudge("not_ready", { shownAt: NOW - 1000 }, NOW)).toBe(true);
    expect(shouldShowNudge("not_ready", { dismissedAt: NOW - 1000 }, NOW)).toBe(false);
    expect(shouldShowNudge("not_ready", { dismissedAt: NOW - DISMISS_GAP_NOT_READY }, NOW)).toBe(
      true,
    );
  });

  it("shows a weaker profile at most once per gap", () => {
    expect(shouldShowNudge("good", {}, NOW)).toBe(true);
    expect(shouldShowNudge("good", { shownAt: NOW - 1000 }, NOW)).toBe(false);
    expect(shouldShowNudge("basic", { shownAt: NOW - SHOW_GAP }, NOW)).toBe(true);
  });

  it("waits longer after a dismissal", () => {
    const dismissed = { shownAt: NOW - SHOW_GAP * 2, dismissedAt: NOW - SHOW_GAP * 2 };
    expect(shouldShowNudge("good", dismissed, NOW)).toBe(false);
    expect(shouldShowNudge("good", { dismissedAt: NOW - DISMISS_GAP }, NOW)).toBe(true);
  });
});
