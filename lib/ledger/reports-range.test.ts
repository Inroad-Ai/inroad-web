import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { SPLIT } from "./reports-data";
import { RANGES, reportFor } from "./reports-range";
import { PIPELINE_KEYS } from "./types";

const total = (numbers: number[]) => numbers.reduce((sum, value) => sum + value, 0);

describe.each(PIPELINE_KEYS)("the report for %s", (pipeline) => {
  const { report } = DATA[pipeline];
  const [all, two, one] = RANGES[pipeline];

  it("shows the numbers of the design for the whole time", () => {
    const shown = reportFor(pipeline, report, all ?? { key: "", name: "", last: 9 });
    expect(shown.points).toEqual(report.trend.points);
    expect(shown.reasons.map((bar) => bar.label)).toEqual(
      report.reasons.bars.map((bar) => bar.label),
    );
    expect(shown.leftOut).toEqual(report.leftOut.bars);
    expect(shown.speed).toEqual(report.speed.bars);
    expect(shown.title).toBe(report.title);
  });

  it("gets smaller with a shorter time", () => {
    const sizes = [all, two, one].map((range) =>
      range ? total(reportFor(pipeline, report, range).leftOut.map((bar) => bar.count)) : 0,
    );
    expect(sizes[0]).toBeGreaterThan(sizes[1] ?? 0);
    expect(sizes[1]).toBeGreaterThan(sizes[2] ?? 0);
  });

  it("splits the reasons into the same weeks as the messages", () => {
    if (pipeline === "map") return;
    report.trend.points.forEach((point, week) => {
      const parts = Object.values(SPLIT[pipeline].reasons).map((weeks) => weeks[week] ?? [0, 0]);
      expect(total(parts.map(([sent]) => sent))).toBe(point.first);
      expect(total(parts.map(([, answered]) => answered))).toBe(point.second);
    });
  });
});

describe("messages sent now", () => {
  it("come in as one more week without answers", () => {
    const range = RANGES.find[0];
    if (!range) throw new Error("no range");
    const shown = reportFor("find", DATA.find.report, range, 2);
    expect(shown.title).toBe("4 of 11 people answered");
    expect(shown.points.at(-1)).toEqual({ label: "This week", first: 2, second: 0 });
  });

  it.each(["find", "job", "meet"] as const)("stay out of the past weeks of %s", (pipeline) => {
    const { report } = DATA[pipeline];
    for (const range of RANGES[pipeline].slice(1)) {
      expect(reportFor(pipeline, report, range, 2)).toEqual(reportFor(pipeline, report, range));
    }
  });

  it("leave last week at 3 of 5", () => {
    const range = RANGES.find[2];
    if (!range) throw new Error("no range");
    const shown = reportFor("find", DATA.find.report, range, 2);
    expect(shown.title).toBe("3 of 5 people answered");
    expect(shown.points).toHaveLength(1);
  });
});
