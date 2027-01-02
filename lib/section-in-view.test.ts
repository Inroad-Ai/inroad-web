import { describe, expect, it } from "vitest";

import { sectionAt } from "./section-in-view";

describe("sectionAt", () => {
  const places = [
    { id: "companies", top: -400 },
    { id: "people", top: 120 },
    { id: "emails", top: 700 },
  ];

  it("is the last part that has reached the line", () => {
    expect(sectionAt(places, 300)).toBe("people");
    expect(sectionAt(places, 100)).toBe("companies");
  });

  it("is the first part before any has reached it", () => {
    expect(sectionAt([{ id: "companies", top: 500 }], 300)).toBe("companies");
  });

  it("follows the page, not the order the steps are listed in", () => {
    const productFirst = [
      { id: "companies", top: 900 },
      { id: "product", top: 200 },
    ];
    expect(sectionAt(productFirst, 300)).toBe("product");
    expect(sectionAt(productFirst, 100)).toBe("product");
  });

  it("is nothing when no part is on the page", () => {
    expect(sectionAt([], 300)).toBeNull();
  });
});
