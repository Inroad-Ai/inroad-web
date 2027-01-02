import { describe, expect, it } from "vitest";

import { moveTo } from "./paging";

describe("moveTo", () => {
  const at = { page: 1, resetOn: "zaid" };

  it("changes nothing when that page is already open", () => {
    expect(moveTo(1, "zaid")(at)).toBe(at);
  });

  it("opens another page, or the same one of another search", () => {
    expect(moveTo(2, "zaid")(at)).toEqual({ page: 2, resetOn: "zaid" });
    expect(moveTo(1, "hammad")(at)).toEqual({ page: 1, resetOn: "hammad" });
  });
});
