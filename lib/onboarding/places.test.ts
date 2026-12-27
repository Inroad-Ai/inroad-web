import { describe, expect, it } from "vitest";

import {
  addCustomerPlace,
  addMeetPlace,
  customerWhere,
  MIXED_FROM_CITY,
  MIXED_FROM_COUNTRY,
  placeFromFact,
  placeFromText,
  placeOffers,
  placesFromWhere,
  searchPlaces,
  type Place,
} from "./places";

const country = (name: string, code: string): Place => ({ kind: "country", name, code });
const city = (name: string, code: string | null): Place => ({ kind: "city", name, country: code });
const gulf = placeFromText("Gulf countries")!;

const placesOf = (result: ReturnType<typeof addCustomerPlace>) =>
  "places" in result ? result.places : null;

describe("searchPlaces", () => {
  it("finds countries, cities and groups, names that start with the text first", () => {
    const names = searchPlaces("ka").map((p) => p.name);
    expect(names[0]).toBe("Karachi");
    expect(names).toContain("Kazakhstan");
    expect(searchPlaces("gulf")[0]).toEqual(gulf);
  });

  it("knows short names", () => {
    expect(searchPlaces("uae")[0]).toEqual(country("United Arab Emirates", "AE"));
    expect(placeFromText("UK")).toEqual(country("United Kingdom", "GB"));
  });

  it("returns nothing for empty text and keeps to the limit", () => {
    expect(searchPlaces("  ")).toEqual([]);
    expect(searchPlaces("a", 3)).toHaveLength(3);
  });
});

describe("placeFromText", () => {
  it("keeps a typed place that is not on the list as a city with no country", () => {
    expect(placeFromText(" Bay  Area ")).toEqual(city("Bay Area", null));
    expect(placeFromText("karachi")).toEqual(city("Karachi", "PK"));
    expect(placeFromText("")).toBeNull();
  });

  it("offers a fact only when the place is known", () => {
    expect(placeFromFact("Lahore, Pakistan")).toEqual(city("Lahore", "PK"));
    expect(placeFromFact("Somewhere small")).toBeNull();
  });

  it("offers the location from step 1 with its source", () => {
    const label = () => "GitHub";
    expect(
      placeOffers(
        [{ key: "location", value: "Karachi", source: "public", source_name: "x" }],
        label,
      ),
    ).toEqual([{ place: city("Karachi", "PK"), source: "from GitHub" }]);
    expect(placeOffers([{ key: "location", value: "Karachi", source: "told" }], label)).toEqual([
      { place: city("Karachi", "PK"), source: "from what you told us" },
    ]);
    expect(placeOffers([{ key: "company", value: "Karachi", source: "told" }], label)).toEqual([]);
  });
});

describe("addMeetPlace", () => {
  it("keeps a group as one entry and stops at five", () => {
    let list: Place[] = [];
    for (const name of ["Gulf countries", "Karachi", "Pakistan", "London", "Berlin"]) {
      const next = addMeetPlace(list, placeFromText(name)!);
      list = "places" in next ? next.places : list;
    }
    expect(list).toHaveLength(5);
    expect(list[0]).toEqual(gulf);
    expect(addMeetPlace(list, placeFromText("Paris")!)).toEqual({
      error: "Pick at most 5 places.",
    });
    expect(addMeetPlace(list, placeFromText("karachi")!)).toEqual({ places: list });
  });
});

describe("customer places", () => {
  it("maps no chips to worldwide", () => {
    expect(customerWhere([])).toEqual({ scope: "worldwide", countries: [], cities: [] });
  });

  it("maps countries and groups to country codes", () => {
    expect(customerWhere([country("Pakistan", "PK"), gulf])).toEqual({
      scope: "countries",
      countries: ["PK", "AE", "SA", "QA", "OM", "KW", "BH"],
      cities: [],
    });
  });

  it("maps cities to their names and their countries' codes", () => {
    expect(
      customerWhere([city("Karachi", "PK"), city("Lahore", "PK"), city("Dubai", "AE")]),
    ).toEqual({ scope: "cities", countries: ["PK", "AE"], cities: ["Karachi", "Lahore", "Dubai"] });
  });

  it("asks for the country of a city it does not know", () => {
    expect(addCustomerPlace([], city("Bay Area", null))).toEqual({ needsCountry: true });
    expect(placesOf(addCustomerPlace([], city("Bay Area", "US")))).toEqual([
      city("Bay Area", "US"),
    ]);
  });

  it("refuses a whole country once a city is in, and the reverse", () => {
    expect(addCustomerPlace([city("Karachi", "PK")], country("Germany", "DE"))).toEqual({
      error: MIXED_FROM_COUNTRY,
    });
    expect(addCustomerPlace([country("Germany", "DE")], city("Karachi", "PK"))).toEqual({
      error: MIXED_FROM_CITY,
    });
    expect(addCustomerPlace([city("Dubai", "AE")], gulf)).toEqual({ error: MIXED_FROM_COUNTRY });
  });

  it("allows the country of a city already picked", () => {
    expect(
      placesOf(addCustomerPlace([city("Karachi", "PK")], country("Pakistan", "PK"))),
    ).toHaveLength(2);
    expect(
      placesOf(addCustomerPlace([country("Pakistan", "PK")], city("Lahore", "PK"))),
    ).toHaveLength(2);
  });

  it("stops at 30 countries and 20 cities", () => {
    const countries: Place[] = [];
    for (const code of "AF AL DZ AD AO AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA".split(
      " ",
    )) {
      countries.push(country(code, code));
    }
    expect(addCustomerPlace(countries, country("Chile", "CL"))).toEqual({
      error: "Pick at most 30 countries.",
    });
    const cities = Array.from({ length: 20 }, (_, i) => city(`Town ${i}`, "PK"));
    expect(addCustomerPlace(cities, city("Town 20", "PK"))).toEqual({
      error: "Add at most 20 cities.",
    });
  });

  it("rebuilds chips from a saved where", () => {
    expect(placesFromWhere({ scope: "worldwide", countries: [], cities: [] })).toEqual([]);
    expect(placesFromWhere({ scope: "countries", countries: ["PK"], cities: [] })).toEqual([
      country("Pakistan", "PK"),
    ]);
    expect(
      placesFromWhere({
        scope: "cities",
        countries: ["PK"],
        cities: ["Karachi", "Hyderabad Sindh"],
      }),
    ).toEqual([city("Karachi", "PK"), city("Hyderabad Sindh", "PK")]);
  });
});
