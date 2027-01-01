import { describe, expect, it } from "vitest";

import { needsTools, pageText, pageWindow } from "./list-page";

describe("pageWindow", () => {
  it("shows every page while they fit", () => {
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 0)).toEqual([]);
  });

  it("keeps two pages at each end and the ones around the open page", () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, null, 9, 10]);
    expect(pageWindow(10, 10)).toEqual([1, 2, null, 9, 10]);
    expect(pageWindow(5, 12)).toEqual([1, 2, 3, 4, 5, 6, null, 11, 12]);
    expect(pageWindow(6, 12)).toEqual([1, 2, null, 5, 6, 7, null, 11, 12]);
  });

  it("never skips a single page", () => {
    for (let count = 8; count < 30; count += 1) {
      for (let page = 1; page <= count; page += 1) {
        const shown = pageWindow(page, count);
        shown.forEach((n, index) => {
          if (n !== null) return;
          const before = shown[index - 1] as number;
          const after = shown[index + 1] as number;
          expect(after - before).toBeGreaterThan(2);
        });
        expect(shown).toContain(page);
      }
    }
  });
});

describe("pageText", () => {
  it("stops at the last item", () => {
    expect(pageText(1, 10, 34)).toBe("Showing 1 to 10 of 34");
    expect(pageText(4, 10, 34)).toBe("Showing 31 to 34 of 34");
  });
});

describe("needsTools", () => {
  it("leaves a short list alone", () => {
    expect(needsTools(3)).toBe(false);
    expect(needsTools(4)).toBe(true);
  });
});
