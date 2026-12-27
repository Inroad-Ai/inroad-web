import { describe, expect, it } from "vitest";

import {
  boxHeight,
  bowed,
  fitConnections,
  freeSpot,
  inside,
  layoutConnections,
  overlaps,
  type Box,
  type Layout,
  type LayoutGroup,
} from "./connections-layout";

const LABELS = ["Same problem", "You can help", "Same school", "Same place", "Same kind of work"];

function groupsOf(people: number, groups: number): LayoutGroup[] {
  return Array.from({ length: groups }, (_, g) => ({
    kind: `k${g}`,
    label: LABELS[g],
    people: Array.from({ length: people }, (_, i) => `p${i}`).filter((_, i) => i % groups === g),
  }));
}

function problems(layout: Layout, box: Box): string[] {
  const all = [
    { id: "you", rect: layout.you },
    ...layout.people.map((p) => ({ id: p.id, rect: p.rect })),
    ...layout.pills.map((p) => ({ id: p.label, rect: p.rect })),
  ];
  return all.flatMap((a, i) => [
    ...(inside(a.rect, box) ? [] : [`${a.id} is outside`]),
    ...all
      .slice(i + 1)
      .filter((b) => overlaps(a.rect, b.rect))
      .map((b) => `${a.id} overlaps ${b.id}`),
  ]);
}

const WIDTHS = [730, 640, 560, 340, 330];

describe("layoutConnections", () => {
  const cases = WIDTHS.flatMap((width) =>
    Array.from({ length: 14 }, (_, i) => i + 1).flatMap((people) =>
      [1, 2, 3, 4, 5]
        .filter((groups) => groups <= people)
        .map((groups) => ({ width, people, groups })),
    ),
  );

  it("draws everyone once with nothing overlapping or outside the box", () => {
    const bad = cases.flatMap(({ width, people, groups }) => {
      const box = { width, height: boxHeight(people, width) };
      const layout = layoutConnections(groupsOf(people, groups), box);
      const found = problems(layout, box);
      if (layout.people.length !== people) found.push("someone is missing");
      if (layout.pills.length !== groups) found.push("a pill is missing");
      return found.map((what) => `${width}px ${people} people ${groups} groups: ${what}`);
    });
    expect(bad).toEqual([]);
  });

  it("holds the full drawing in the sizes of the design", () => {
    for (const box of [
      { width: 730, height: 660 },
      { width: 340, height: 560 },
    ]) {
      for (const people of [1, 2, 5, 10, 14]) {
        for (let groups = 1; groups <= Math.min(5, people); groups += 1) {
          expect(problems(layoutConnections(groupsOf(people, groups), box), box)).toEqual([]);
        }
      }
    }
  });

  it("keeps room for long labels", () => {
    const box = { width: 340, height: 560 };
    const groups = groupsOf(14, 5).map((g) => ({ ...g, label: `${g.label} and much more text` }));
    expect(problems(layoutConnections(groups, box), box)).toEqual([]);
  });

  it("is the same every time", () => {
    const box = { width: 730, height: 660 };
    expect(layoutConnections(groupsOf(11, 4), box)).toEqual(
      layoutConnections(groupsOf(11, 4), box),
    );
  });

  it("centres one to three people in the panel", () => {
    for (const people of [1, 2, 3]) {
      const box = { width: 730, height: boxHeight(people, 730) };
      const layout = layoutConnections(groupsOf(people, 1), box);
      const rects = [layout.you, ...layout.people.map((p) => p.rect)];
      const high = Math.min(...rects.map((r) => r.y - r.h / 2));
      const low = Math.max(...rects.map((r) => r.y + r.h / 2));
      expect((high + low) / 2).toBeCloseTo(box.height / 2);
    }
  });
});

describe("fitConnections", () => {
  // The panel's width in a 375, 768, 1280 and 1440 wide window.
  const panels = [333, 726, 620, 780];
  const labels = [
    "You can help them",
    "Same kind of work",
    "They can help you with hiring",
    "Same problem",
    "Same school",
    "You met",
  ];
  /** Groups of uneven size, since real ones are. */
  const uneven = (people: number, groups: number, first: number): LayoutGroup[] => {
    const sizes = Array.from({ length: groups }, () => 1);
    for (let left = people - groups, i = 0; left > 0; left -= 1, i += 1) {
      sizes[i % Math.min(first, groups)] += 1;
    }
    let n = 0;
    return sizes.map((size, g) => ({
      kind: `k${g}`,
      label: labels[g],
      people: Array.from({ length: size }, () => `p${n++}`),
    }));
  };

  it.each(panels)("covers nobody and nothing in a panel %i wide", (width) => {
    const bad: string[] = [];
    for (const people of [1, 3, 9, 15]) {
      for (let groups = 1; groups <= Math.min(6, people); groups += 1) {
        for (let first = 1; first <= groups; first += 1) {
          const drawn = uneven(people, groups, first);
          const { layout, box } = fitConnections(drawn, width);
          const found = problems(layout, box);
          if (layout.people.length !== people) found.push("someone is missing");
          if (layout.pills.length !== groups) found.push("a pill is missing");
          bad.push(...found.map((what) => `${people} people ${groups} groups: ${what}`));
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("is only taller than usual when the usual panel is too small", () => {
    const few = fitConnections(uneven(3, 1, 1), 780);
    expect(few.box.height).toBe(boxHeight(3, 780));
    const many = fitConnections(uneven(15, 6, 1), 333);
    expect(many.box.height).toBeGreaterThanOrEqual(boxHeight(15, 333));
    expect(many.box.height).toBeLessThan(1200);
  });
});

describe("people reached through someone", () => {
  const box = (width: number, n: number) => ({ width, height: boxHeight(n, width) });

  it("draws them beside who leads to them, with no pill of their own", () => {
    for (const width of WIDTHS) {
      for (let shared = 1; shared <= 10; shared += 1) {
        const groups = [
          ...groupsOf(shared, Math.min(3, shared)),
          { kind: "met", label: "You met", people: ["v"] },
        ];
        const reached = [
          { id: "x", via: "v" },
          { id: "y", via: "p0" },
        ];
        const area = box(width, shared + 3);
        const layout = layoutConnections(groups, area, reached);
        expect(problems(layout, area)).toEqual([]);
        expect(layout.people).toHaveLength(shared + 3);
        expect(layout.pills).toHaveLength(groups.length);
        const ids = layout.people.map((p) => p.id);
        expect(ids.indexOf("x")).toBe(ids.indexOf("v") + 1);
        expect(layout.people.find((p) => p.id === "x")?.group).toBe("reached");
      }
    }
  });

  it("spreads a few people across the panel", () => {
    for (const people of [2, 3]) {
      const area = box(730, people);
      const xs = layoutConnections(groupsOf(people, 1), area).people.map((p) => p.avatar.x);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(area.width * 0.55);
    }
  });
});

describe("freeSpot", () => {
  it("stays where it is wanted when that is free, else moves beside", () => {
    const box = { width: 200, height: 200 };
    const size = { w: 40, h: 20 };
    expect(freeSpot({ x: 100, y: 100 }, size, [], box)).toEqual({ x: 100, y: 100, ...size });
    const taken = { x: 100, y: 100, w: 60, h: 60 };
    const spot = freeSpot({ x: 100, y: 100 }, size, [taken], box);
    expect(spot && overlaps(spot, taken)).toBe(false);
    expect(freeSpot({ x: 100, y: 100 }, size, [{ ...taken, w: 400, h: 400 }], box)).toBeNull();
  });
});

describe("bowed", () => {
  it("bends away from You and stays inside the box", () => {
    const box = { width: 400, height: 400 };
    const { middle } = bowed({ x: 50, y: 300 }, { x: 350, y: 300 }, { x: 200, y: 200 }, box);
    expect(middle.y).toBeGreaterThan(300);
    expect(middle.y).toBeLessThanOrEqual(400);
  });
});
