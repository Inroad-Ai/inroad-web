import { describe, expect, it } from "vitest";

import { linkIn, readLink } from "./context-link";

describe("a link as context", () => {
  it("keeps the address and the page, without the rest", () => {
    expect(readLink(" https://www.shop.example/prices/ ")).toBe("shop.example/prices");
    expect(readLink("shop.example")).toBe("shop.example");
  });
  it("says no to what is not an address", () => {
    for (const text of ["", "shop", "a page", "mara@shop.example", "javascript:x"])
      expect(readLink(text)).toBeNull();
  });
  it("tells a link from a file and from a list", () => {
    expect(linkIn("Companies, prices.pdf, shop.example/prices")).toBe("shop.example/prices");
    expect(linkIn("Companies, prices.pdf")).toBeUndefined();
  });
});
