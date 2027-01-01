import { describe, expect, it } from "vitest";

import { sameProduct, siteKey } from "./same-product";

const ledgerly = { name: "Ledgerly", website: "https://ledgerly.app/" };
const shelf = { name: "Shelf Buddy", website: null };
const known = [shelf, ledgerly];

const site = (website: string) => ({ hasSite: true, website, name: "" });
const words = (name: string) => ({ hasSite: false, website: "", name });

describe("siteKey", () => {
  it("is the same however the address is typed", () => {
    for (const typed of [
      "ledgerly.app",
      "www.ledgerly.app",
      "http://ledgerly.app",
      "HTTPS://WWW.Ledgerly.app/pricing?from=ad#top",
    ]) {
      expect(siteKey(typed)).toBe("ledgerly.app");
    }
  });

  it("keeps another part of the site apart, since it can be another product", () => {
    expect(siteKey("docs.ledgerly.app")).not.toBe(siteKey("ledgerly.app"));
  });

  it("counts the page on a site many people share", () => {
    expect(siteKey("github.com/ana/one")).not.toBe(siteKey("github.com/ana/two"));
    expect(siteKey("github.com/Ana/One/")).toBe(siteKey("www.github.com/ana/one"));
  });

  it("is nothing for text that is not an address", () => {
    expect(siteKey("ledgerly")).toBeNull();
    expect(siteKey("")).toBeNull();
  });
});

describe("sameProduct", () => {
  it("finds the product with the same website", () => {
    expect(sameProduct(site("www.ledgerly.app/pricing"), known)).toBe(ledgerly);
    expect(sameProduct(site("other.app"), known)).toBeNull();
    expect(sameProduct(site(""), known)).toBeNull();
  });

  it("compares names when there is no website", () => {
    expect(sameProduct(words("  shelf   buddy "), known)).toBe(shelf);
    expect(sameProduct(words("LEDGERLY"), known)).toBe(ledgerly);
    expect(sameProduct(words("Shelf"), known)).toBeNull();
    expect(sameProduct(words(" "), [{ name: "", website: null }])).toBeNull();
  });

  it("does not use a left over name once a website is given", () => {
    expect(sameProduct({ ...site("other.app"), name: "Ledgerly" }, known)).toBeNull();
  });

  it("finds nothing among no products", () => {
    expect(sameProduct(site("ledgerly.app"), [])).toBeNull();
  });
});
