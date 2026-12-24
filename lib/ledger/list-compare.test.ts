import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { bestOf, compareItems } from "./list-compare";

describe("comparing items side by side", () => {
  it("shows the usual three when nobody asks for others", () => {
    for (const pipeline of ["find", "job", "meet", "map"] as const) {
      const found = compareItems(pipeline, DATA[pipeline].items, "");
      expect(found?.items).toHaveLength(3);
      expect(found?.comparison.rows).toHaveLength(6);
    }
  });
  it("keeps the order of the story when the same three are picked in another order", () => {
    const found = compareItems("find", DATA.find.items, "10,4,5");
    expect(found?.items.map((item) => item.index)).toEqual([4, 5, 10]);
    expect(found?.items[found.comparison.winner]?.name).toBe("Northwind Parcel");
  });
  it("compares any other picks from what the list knows", () => {
    const ids = DATA.job.items.slice(0, 2).map((item) => item.index);
    const found = compareItems("job", DATA.job.items, ids.join(","));
    expect(found?.items).toHaveLength(2);
    expect(found?.comparison.rows.every((row) => row.answers.length === 2)).toBe(true);
  });
  it("has nothing to show for one item, unknown items or an empty list", () => {
    expect(compareItems("map", DATA.map.items, "1")).toBeNull();
    expect(compareItems("map", DATA.map.items, "x,99")).toBeNull();
    expect(compareItems("map", [], "")).toBeNull();
  });
  it("names no winner when all are equal", () => {
    expect(bestOf([2, 2, 2])).toEqual([]);
    expect(bestOf([1, 3, 3])).toEqual([1, 2]);
  });
});
