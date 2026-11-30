import { describe, expect, it } from "vitest";

import { absenceMessage } from "./people-status";

const FALLBACK = "No named people came back from their site.";

describe("absenceMessage", () => {
  it("falls back when the status is missing", () => {
    expect(absenceMessage(null, FALLBACK)).toEqual({ text: FALLBACK, reason: null });
    expect(absenceMessage(undefined, FALLBACK).text).toBe(FALLBACK);
  });

  it("falls back when people were found", () => {
    expect(absenceMessage({ state: "found", reason: null }, FALLBACK).text).toBe(FALLBACK);
  });

  it("says something different for each cause", () => {
    const states = ["not_collected", "no_page", "none_listed", "failed", "suppressed"] as const;
    const texts = states.map((state) => absenceMessage({ state, reason: null }, FALLBACK).text);
    expect(new Set(texts).size).toBe(states.length);
    expect(texts).not.toContain(FALLBACK);
  });

  it("names the suppression", () => {
    expect(absenceMessage({ state: "suppressed", reason: null }, FALLBACK).text).toContain(
      "asked not to be listed",
    );
  });

  it("explains a failure with its reason, capitalised and punctuated", () => {
    expect(absenceMessage({ state: "failed", reason: "timeout" }, FALLBACK).reason).toBe(
      "Timeout.",
    );
    expect(
      absenceMessage({ state: "not_collected", reason: "off for this run." }, FALLBACK),
    ).toEqual(expect.objectContaining({ reason: "Off for this run." }));
  });

  it("drops the reason when the message already says it", () => {
    for (const state of ["none_listed", "no_page", "suppressed"] as const) {
      const result = absenceMessage({ state, reason: "the pages read list nobody" }, FALLBACK);
      expect(result.reason).toBeNull();
    }
  });

  it("drops a blank reason", () => {
    expect(absenceMessage({ state: "failed", reason: "  " }, FALLBACK).reason).toBeNull();
  });
});
