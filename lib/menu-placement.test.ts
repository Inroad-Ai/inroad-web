import { describe, expect, it } from "vitest";

import { placeMenu } from "./menu-placement";

const viewport = { width: 1000, height: 700 };
const menu = { width: 200, height: 150 };
const at = (top: number, left = 400) => ({ top, bottom: top + 32, left, right: left + 100 });

describe("placeMenu", () => {
  it("opens below the trigger when it fits", () => {
    expect(placeMenu({ trigger: at(100), menu, viewport, align: "left" })).toEqual({
      top: 140,
      left: 400,
      flipped: false,
    });
  });

  it("flips above near the bottom of the viewport", () => {
    const placed = placeMenu({ trigger: at(640), menu, viewport, align: "left" });
    expect(placed.flipped).toBe(true);
    expect(placed.top).toBe(640 - 8 - 150);
  });

  it("stays below when above is no roomier", () => {
    const tall = { width: 200, height: 600 };
    expect(placeMenu({ trigger: at(100), menu: tall, viewport, align: "left" }).flipped).toBe(
      false,
    );
  });

  it("right-aligns to the trigger edge", () => {
    expect(placeMenu({ trigger: at(100), menu, viewport, align: "right" }).left).toBe(300);
  });

  it("keeps the menu inside the viewport sideways", () => {
    expect(placeMenu({ trigger: at(100, 950), menu, viewport, align: "left" }).left).toBe(792);
    expect(placeMenu({ trigger: at(100, 0), menu, viewport, align: "right" }).left).toBe(8);
  });
});
