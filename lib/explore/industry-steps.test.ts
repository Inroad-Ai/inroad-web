import { describe, expect, it } from "vitest";

import {
  buildingParts,
  isNewPipeline,
  onTheWay,
  partTitle,
  readyParts,
  type PartRead,
} from "./industry-steps";

const states = (progress: Parameters<typeof buildingParts>[0]) =>
  buildingParts(progress).map((part) => part.state);

describe("buildingParts", () => {
  it("starts on the companies before anything is reported", () => {
    expect(states(null)[0]).toBe("running");
    expect(
      states(null)
        .slice(1)
        .every((s) => s === "pending"),
    ).toBe(true);
    expect(buildingParts(null).every((part) => part.count === null)).toBe(true);
  });

  it("ticks what is found and keeps its number", () => {
    const parts = buildingParts({ step: "people", companies: 24, news: 9 });
    expect(parts.map((part) => part.state)).toEqual([
      "done",
      "done",
      "done",
      "running",
      "pending",
      "pending",
      "pending",
    ]);
    expect(parts[0].count).toBe(24);
    expect(parts[2].count).toBe(9);
  });

  it("leaves out the number of problems, which can still drop", () => {
    const parts = buildingParts({ step: "primer", problems: 7 });
    expect(parts.find((part) => part.id === "problems")).toMatchObject({
      state: "done",
      count: null,
    });
  });

  it("ticks the communities from the start when there are some", () => {
    expect(buildingParts(null, 2).at(-1)).toMatchObject({ state: "done", count: 2 });
    expect(buildingParts(null, 0).at(-1)).toMatchObject({ state: "pending", count: null });
  });

  it("stays on the first part for a step it does not know", () => {
    expect(states({ step: "something-new" })[0]).toBe("running");
  });
});

describe("readyParts", () => {
  const read = (status: PartRead["status"], count: number | null = null) => ({ status, count });

  it("shows each part as loading, failed or here, with a number only when it is here", () => {
    const parts = readyParts({
      companies: read("ready", 24),
      parts: read("ready", 0),
      news: read("error", 3),
      people: read("loading", 2),
      problems: read("ready", 4),
      primer: read("ready"),
      communities: read("loading"),
    });
    expect(parts.map((part) => [part.state, part.count])).toEqual([
      ["done", 24],
      ["done", 0],
      ["failed", null],
      ["running", null],
      ["done", 4],
      ["done", null],
      ["running", null],
    ]);
  });
});

describe("onTheWay", () => {
  it("says what was found, then how far the reading is, then what will come", () => {
    expect(onTheWay("companies", { step: "sort", companies: 1 })).toBe("1 company found so far.");
    expect(onTheWay("companies", { step: "count", companies: 24 })).toBe("24 companies found.");
    expect(onTheWay("companies", { step: "collect", sites_total: 26 })).toBe(
      "0 of 26 websites read.",
    );
    expect(onTheWay("primer", null)).toContain("A short read");
  });
});

describe("partTitle", () => {
  it("counts what is there, and leaves an empty part its own name", () => {
    expect(partTitle("parts", 6)).toBe("6 parts of this industry");
    expect(partTitle("people", 1)).toBe("1 person to follow");
    expect(partTitle("news", 0)).toBeUndefined();
    expect(partTitle("primer", 1)).toBeUndefined();
  });
});

describe("isNewPipeline", () => {
  it("holds for one day", () => {
    const now = Date.parse("2027-01-01T12:00:00Z");
    expect(isNewPipeline(Date.parse("2027-01-01T08:00:00Z"), now)).toBe(true);
    expect(isNewPipeline(Date.parse("2026-12-30T08:00:00Z"), now)).toBe(false);
    expect(isNewPipeline(undefined, now)).toBe(false);
  });
});
