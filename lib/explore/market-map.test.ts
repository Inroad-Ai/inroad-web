import { describe, expect, it } from "vitest";

import type { ExploreCompany, ExplorePart } from "@/lib/data/explore";

import {
  companiesBehind,
  countChanges,
  countOf,
  layoutBlocks,
  mapHeadline,
  namesThatFit,
  newSince,
  shadeOf,
  splitParts,
} from "./market-map";

const part = (name: string, facts: Partial<ExplorePart> = {}): ExplorePart => ({
  slug: name.toLowerCase(),
  name,
  companies: 10,
  knownYear: 5,
  newCompanies: 0,
  rounds12m: null,
  hiring90d: null,
  ...facts,
});

const solar = part("Solar", { newCompanies: 3 });
const wind = part("Wind", { newCompanies: 8, rounds12m: 1 });
const heat = part("Heat");
const tidal = part("Tidal", { newCompanies: null });
const names = (parts: ExplorePart[]) => parts.map((p) => p.name);

describe("splitParts", () => {
  it("sizes only parts with a count and keeps none and not known apart", () => {
    const split = splitParts([solar, heat, tidal, wind], "new");
    expect(names(split.sized)).toEqual(["Wind", "Solar"]);
    expect(names(split.none)).toEqual(["Heat"]);
    expect(names(split.unknown)).toEqual(["Tidal"]);
  });
});

describe("mapHeadline", () => {
  const headline = (parts: ExplorePart[]) => mapHeadline(splitParts(parts, "new"), "new");
  it("names the biggest part, or the parts that tie", () => {
    expect(headline([solar, wind])).toBe("Wind has the most new companies");
    const level = part("Hydro", { newCompanies: 8 });
    expect(headline([level, wind])).toBe("Hydro and Wind have the most new companies");
    expect(headline([level, wind, part("Bio", { newCompanies: 8 })])).toBe(
      "3 parts share the most new companies",
    );
  });
  it("tells a real none from a count we do not have", () => {
    expect(headline([heat, tidal])).toBe("No part has new companies yet");
    expect(headline([tidal])).toBe("We do not know the new companies yet");
  });
});

describe("layoutBlocks", () => {
  const area = (b: { width: number; height: number }) => b.width * b.height;
  it.each([[[5]], [[14, 11, 8, 5, 3]], [[1, 1]], [[400, 1, 1, 1, 1, 1, 1, 1]]])(
    "fills the map exactly, inside its edges, for %j",
    (values) => {
      const blocks = layoutBlocks(values);
      expect(blocks).toHaveLength(values.length);
      expect(blocks.reduce((sum, b) => sum + area(b), 0)).toBeCloseTo(10_000, 4);
      for (const b of blocks) {
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.top).toBeGreaterThanOrEqual(0);
        expect(b.left + b.width).toBeLessThanOrEqual(100.0001);
        expect(b.top + b.height).toBeLessThanOrEqual(100.0001);
      }
    },
  );
  it("never overlaps two blocks", () => {
    const blocks = layoutBlocks([14, 11, 8, 5, 3, 2]);
    blocks.forEach((a, i) =>
      blocks.slice(i + 1).forEach((b) => {
        const wide = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
        const tall = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
        expect(wide > 0.001 && tall > 0.001).toBe(false);
      }),
    );
  });
  it("gives a bigger value a bigger block, and a tiny one room for its name", () => {
    const sizes = layoutBlocks([14, 11, 8, 5, 3]).map(area);
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
    const small = layoutBlocks([400, 1]).map(area)[1];
    expect(small).toBeGreaterThan(800);
  });
  it("has nothing to lay out without a count", () => {
    expect(layoutBlocks([])).toEqual([]);
    expect(layoutBlocks([0, 0])).toEqual([]);
  });
});

describe("words and shades", () => {
  it("counts one and many", () => {
    expect(countOf(1, "new")).toBe("1 new company");
    expect(countOf(1200, "hiring")).toBe("1,200 hiring posts");
  });
  it("starts new at the year before the count", () => {
    expect(newSince("2026-12-28")).toBe(2025);
  });
  it("makes the biggest darkest", () => {
    expect(shadeOf(8, 8)).toBe(3);
    expect(shadeOf(1, 8)).toBe(0);
    expect(shadeOf(0, 0)).toBe(0);
  });
  it("shows more names in a bigger block", () => {
    const block = { left: 0, top: 0, width: 100, height: 100 };
    expect(namesThatFit(block)).toBe(5);
    expect(namesThatFit({ ...block, width: 9 })).toBe(1);
  });
});

describe("companiesBehind", () => {
  const company = (name: string, facts: Partial<ExploreCompany>) =>
    ({
      key: name,
      name,
      subIndustry: "Solar",
      foundedYear: null,
      fundingRounds12m: 0,
      hiringPosts90d: 0,
      ...facts,
    }) as ExploreCompany;
  const all = [
    company("old", { foundedYear: 2019, fundingRounds12m: 2 }),
    company("last", { foundedYear: 2025 }),
    company("this", { foundedYear: 2026 }),
    company("no year", {}),
    company("elsewhere", { foundedYear: 2026, subIndustry: "Wind" }),
  ];
  it("lists only companies in the count, and never one with no start year", () => {
    expect(companiesBehind(all, solar, "new", 2025).map((c) => c.name)).toEqual(["this", "last"]);
    expect(companiesBehind(all, solar, "rounds", 2025).map((c) => c.name)).toEqual(["old"]);
  });
});

describe("countChanges", () => {
  const count = { readOn: "2026-12-28", companies: 5, newCompanies: 1, rounds12m: 4 };
  it("lists what moved and skips a count missing on either day", () => {
    expect(
      countChanges(
        { ...count, hiring90d: 9 },
        { ...count, readOn: "2026-12-01", companies: 7, hiring90d: null },
      ),
    ).toEqual([{ label: "Companies", now: 5, before: 7 }]);
  });
});
