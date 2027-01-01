import { describe, expect, it } from "vitest";

import { firstProduct } from "@/lib/founder/first-product";

import {
  customerErrors,
  customerOffers,
  hasLocalBuyers,
  LOCAL_NEEDS_CITY,
  productStart,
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

describe("productStart", () => {
  const nothing = { about: "", goal: "", landingText: "", company: null };

  it("takes the website typed on the home page", () => {
    const start = productStart({ ...nothing, landingText: "example.com" });
    expect(start.website).toBe("https://example.com/");
    expect(start.hasSite).toBe(true);
  });

  it("reads the name and the sentence from the line about them when no goal was asked", () => {
    const start = productStart({
      ...nothing,
      about: "I run Tutorly, an online tutoring platform for school students",
    });
    expect(start.name).toBe("Tutorly");
    expect(start.oneLiner).toBe("online tutoring platform for school students");
    expect(start.hasSite).toBe(false);
  });

  it("prefers the goal, and the company found in step 1 as the name", () => {
    const start = productStart({
      ...nothing,
      about: "I am a founder",
      goal: "Find customers for my invoicing tool",
      company: "Example Labs",
    });
    expect(start.name).toBe("Example Labs");
    expect(start.oneLiner).toBe("invoicing tool");
  });

  it("is empty when they said nothing about a product", () => {
    const start = productStart({ ...nothing, about: "Backend engineer" });
    expect(start.name).toBe("");
    expect(start.oneLiner).toBe("");
  });
});
