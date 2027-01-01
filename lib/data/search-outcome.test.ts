import { describe, expect, it } from "vitest";

import { searchOutcome } from "./search-outcome";

const done = {
  state: "done" as const,
  checked: 24,
  saved: 1,
  leftOut: [
    { name: null, count: 2, why: "listings are the wrong level" },
    { name: null, count: 9, why: "postings had been taken down" },
    { name: null, count: 5, why: "listings were posted over 90 days ago" },
  ],
};

describe("searchOutcome", () => {
  it("says how many were checked and added, then the two biggest reasons", () => {
    expect(searchOutcome(done)).toEqual({
      headline: "We checked 24 openings and added 1 new job.",
      reasons: ["9 postings had been taken down", "5 listings were posted over 90 days ago"],
      rest: ["2 listings are the wrong level"],
    });
  });

  it("says plainly when nothing was added", () => {
    expect(searchOutcome({ ...done, saved: 0 })?.headline).toBe(
      "We checked 24 openings and found nothing new that fits you.",
    );
    expect(searchOutcome({ ...done, checked: null, saved: 3 })?.headline).toBe(
      "The search added 3 new jobs.",
    );
  });

  it("says when the person stopped it, and what was kept", () => {
    const stopped = { ...done, checked: 0, leftOut: [], stopped: true };
    expect(searchOutcome({ ...stopped, saved: 2 })?.headline).toBe(
      "You stopped the last search. It added 2 new jobs.",
    );
    expect(searchOutcome({ ...stopped, saved: 0 })?.headline).toBe(
      "You stopped the last search. It had found nothing yet.",
    );
  });

  it("has nothing to say while a search runs, failed or never ran", () => {
    for (const state of ["running", "failed", "none"] as const) {
      expect(searchOutcome({ ...done, state })).toBeNull();
    }
  });
});
