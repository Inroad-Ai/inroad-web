import { describe, expect, it } from "vitest";

import {
  FIRST_RESEARCH_WAIT_MS,
  SCAN_TIMING,
  USUAL_SCAN_SENTENCE,
  USUAL_SCAN_TIMING,
  elapsedTimingLabel,
  formatScanDuration,
  isFirstRunReady,
  usualScanTiming,
} from "./match-scan";

describe("formatScanDuration", () => {
  it("uses seconds under a minute and a half", () => {
    expect(formatScanDuration(45)).toBe("45 seconds");
    expect(formatScanDuration(89)).toBe("89 seconds");
  });

  it("uses half-minute steps after that", () => {
    expect(formatScanDuration(90)).toBe("1.5 minutes");
    expect(formatScanDuration(120)).toBe("2 minutes");
    expect(formatScanDuration(150)).toBe("2.5 minutes");
  });
});

describe("scan timing copy", () => {
  it("is built from the timing object", () => {
    expect(usualScanTiming({ p50Seconds: 30, p90Seconds: 100 })).toBe(
      "usually about 30 seconds, up to about 1.5 minutes",
    );
    expect(USUAL_SCAN_TIMING).toBe(usualScanTiming(SCAN_TIMING));
    expect(USUAL_SCAN_SENTENCE.startsWith("Usually about")).toBe(true);
  });

  it("flags a scan past p90 as slow", () => {
    expect(elapsedTimingLabel(SCAN_TIMING.p90Seconds + 1)).toContain("longer than usual");
    expect(elapsedTimingLabel(10)).toBe(`10s elapsed, ${USUAL_SCAN_TIMING}`);
  });
});

describe("isFirstRunReady", () => {
  const none = { matched_company_ids: [], researched_company_ids: [] };
  const saved = { matched_company_ids: ["a", "b"], researched_company_ids: [] };

  it("waits while nothing is matched", () => {
    expect(isFirstRunReady(none, null, 10_000_000)).toBe(false);
  });

  it("waits for research once a match is saved", () => {
    expect(isFirstRunReady(saved, 1_000, 1_000 + 10_000)).toBe(false);
  });

  it("is ready as soon as one company has its research", () => {
    expect(isFirstRunReady({ ...saved, researched_company_ids: ["a"] }, 1_000, 1_001)).toBe(true);
  });

  it("stops waiting for research after the wait, so nobody is held on a slow site", () => {
    expect(isFirstRunReady(saved, 1_000, 1_000 + FIRST_RESEARCH_WAIT_MS)).toBe(true);
  });
});
