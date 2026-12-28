import { describe, expect, it } from "vitest";

import { pageActions } from "./page-actions";

describe("pageActions", () => {
  it("matches a page and the pages under it", () => {
    expect(pageActions("/deals")?.page).toBe("Deals");
    expect(pageActions("/companies/3")?.page).toBe("Companies");
  });

  it("offers nothing for other pages", () => {
    expect(pageActions("/settings")).toBeNull();
    expect(pageActions("/dealsroom")).toBeNull();
  });
});
