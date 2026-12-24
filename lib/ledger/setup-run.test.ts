import { describe, expect, test } from "vitest";

import { INFO } from "./data";
import { FILTERS, fittingRows, helpfulChanges, wordsUnknown } from "./setup-rows";
import {
  beginRun,
  continueFrom,
  END,
  haltRun,
  isRunning,
  progressAt,
  rowChoice,
  runs,
} from "./setup-run";
import { PIPELINE_KEYS } from "./types";

const T = 1_000_000;
const empty = runs.of("find").getInitial();
const started = beginRun(empty, { text: "fernlight.example", file: "", gate: "" }, T);

describe("progress over time", () => {
  test("follows the clock and stops at the end", () => {
    expect(progressAt(empty, T)).toBe(0);
    expect(progressAt(started, T)).toBe(0);
    expect(progressAt(started, T + 3000)).toBe(3);
    expect(progressAt(started, T + 60_000)).toBe(END);
    expect(isRunning(started, T + 3000)).toBe(true);
    expect(isRunning(started, T + 60_000)).toBe(false);
  });
  test("never goes back when the clock is changed", () =>
    expect(progressAt(started, T - 5000)).toBe(0));
  test("stays where it was stopped, and goes on from there", () => {
    const stopped = haltRun(started, "stopped", T + 4000);
    expect(progressAt(stopped, T + 90_000)).toBe(4);
    expect(isRunning(stopped, T + 5000)).toBe(false);
    const again = continueFrom(stopped, 4, T + 90_000);
    expect(progressAt(again, T + 92_000)).toBe(6);
  });
  test("a page we cannot open waits for an answer", () => {
    const gated = beginRun(empty, { text: "x", file: "", gate: "blocked" }, T);
    expect(progressAt(gated, T + 9000)).toBe(1);
  });
  test("a new request keeps the earlier one", () => {
    const next = beginRun(started, { text: "acme.com", file: "", gate: "" }, T + 100);
    expect(next.earlier?.text).toBe("fernlight.example");
  });
});

describe("which results fit", () => {
  test.each(PIPELINE_KEYS)("%s shows everything until something changes", (key) => {
    const choice = rowChoice(key, runs.of(key).getInitial());
    expect(fittingRows(key, choice)).toHaveLength(INFO[key].rows.length);
    for (const place of FILTERS[key].places)
      expect(fittingRows(key, { ...choice, where: place }).length).toBeGreaterThan(0);
  });
  test("a place, a group and a word each leave rows out", () => {
    const choice = rowChoice("find", empty);
    expect(fittingRows("find", { ...choice, where: "Pakistan" })).toEqual([0, 5]);
    expect(fittingRows("find", { ...choice, where: "UK" })).toEqual([1, 2, 6]);
    expect(fittingRows("find", { ...choice, off: [0] })).toEqual([5, 6, 7]);
    expect(fittingRows("find", { ...choice, words: "only teams that use Zendesk" })).toEqual([5]);
    expect(wordsUnknown("find", "bakeries")).toBe(true);
  });
  test("nothing fits, and the changes say what they add", () => {
    const choice = { ...rowChoice("find", empty), where: "Iceland" };
    expect(fittingRows("find", choice)).toEqual([]);
    expect(helpfulChanges("find", choice).at(-1)?.adds).toBe(8);
    expect(fittingRows("find", { ...choice, kept: [4] })).toEqual([4]);
  });
});
