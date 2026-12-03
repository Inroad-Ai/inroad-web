import { describe, expect, it } from "vitest";

import {
  SCAN_TIMING,
  USUAL_SCAN_SENTENCE,
  USUAL_SCAN_TIMING,
  elapsedTimingLabel,
  formatScanDuration,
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
