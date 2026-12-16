import { describe, expect, it } from "vitest";

import { closingLine } from "./match-closing";

const NOW = Date.parse("2026-12-16T12:00:00Z");
const done = { state: "done" as const, runId: "r1", finishedAt: "2026-12-16T11:00:00Z", saved: 3 };

describe("closingLine", () => {
  it("says how many companies a just-finished search saved", () => {
    expect(closingLine(done, null, NOW)).toEqual({
      runId: "r1",
      text: "Your search finished: 3 companies saved to your goal.",
      saved: 3,
    });
    expect(closingLine({ ...done, saved: 1 }, null, NOW)?.text).toBe(
      "Your search finished: 1 company saved to your goal.",
    );
  });

  it("says so when nothing fit", () => {
    expect(closingLine({ ...done, saved: 0 }, null, NOW)?.text).toBe(
      "Your search finished: nothing fit well enough to save this time.",
    );
  });

  it("stays quiet once dismissed, when old, or while the search runs", () => {
    expect(closingLine(done, "r1", NOW)).toBeNull();
    expect(closingLine({ ...done, finishedAt: "2026-12-14T11:00:00Z" }, null, NOW)).toBeNull();
    expect(closingLine({ ...done, state: "running" }, null, NOW)).toBeNull();
    expect(closingLine({ ...done, finishedAt: null }, null, NOW)).toBeNull();
  });
});
