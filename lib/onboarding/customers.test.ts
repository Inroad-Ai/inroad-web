import { describe, expect, it } from "vitest";

import { firstProduct } from "@/lib/founder/first-product";

import { customerErrors, hasLocalBuyers, LOCAL_NEEDS_CITY } from "./customers";
import { customerWhere, placeFromText } from "./places";

const noSite = {
  ...firstProduct("", "Example Labs"),
  hasSite: false,
  oneLiner: "Booking software for clinics",
  buyers: ["Dental clinics"],
};

describe("customerErrors", () => {
  it("asks for a website when one is being typed", () => {
    const answers = { ...firstProduct("", null), hasSite: true, website: "not a site" };
    expect(customerErrors(answers).website).toBeDefined();
    expect(customerErrors({ ...answers, website: "example.com" })).toEqual({});
  });

  it("asks for a city when a buyer is a local place", () => {
    expect(hasLocalBuyers(noSite)).toBe(true);
    expect(customerErrors(noSite).cities).toBe(LOCAL_NEEDS_CITY);
    const where = customerWhere([placeFromText("Karachi")!]);
    expect(customerErrors({ ...noSite, ...where })).toEqual({});
  });

  it("needs the short answers without a website", () => {
    const errors = customerErrors({ ...noSite, name: "", oneLiner: "", buyers: [] });
    expect(Object.keys(errors).sort()).toEqual(["buyers", "name", "oneLiner"]);
  });
});
