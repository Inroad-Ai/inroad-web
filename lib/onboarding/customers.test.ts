import { describe, expect, it } from "vitest";

import { firstProduct } from "@/lib/founder/first-product";

import {
  customerErrors,
  customerOffers,
  hasLocalBuyers,
  LOCAL_NEEDS_CITY,
  whereFromPlace,
} from "./customers";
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

describe("place offers", () => {
  const offer = (name: string) => ({ place: placeFromText(name)!, source: "from GitHub" });

  it("answers with a city and its country, or a whole country", () => {
    expect(whereFromPlace(placeFromText("Karachi")!)).toEqual({
      scope: "cities",
      countries: ["PK"],
      cities: ["Karachi"],
    });
    expect(whereFromPlace(placeFromText("Pakistan")!)).toEqual({
      scope: "countries",
      countries: ["PK"],
      cities: [],
    });
  });

  it("leaves out a city with no known country", () => {
    const offers = [offer("Exampleville"), offer("Karachi")];
    expect(customerOffers({ scope: "worldwide" }, offers)).toEqual([offers[1]]);
  });

  it("offers nothing once the founder has picked where", () => {
    expect(customerOffers({ scope: "countries" }, [offer("Karachi")])).toEqual([]);
  });
});
