import { describe, expect, it } from "vitest";

import type { PrefillRow } from "@/lib/api-client/pending-paths";

import {
  FROM_CONNECTION,
  FROM_TIME_ZONE,
  FROM_WRITTEN,
  homeGuess,
  isVisitorGuess,
  visitorOffers,
  withVisitorOffers,
  type Visitor,
} from "./home";
import type { PlaceOffer } from "./places";

type Row = Pick<PrefillRow, "key" | "value" | "source" | "source_name">;

const told: Row = { key: "location", value: "Lahore", source: "told", source_name: null };
const resume: Row = {
  key: "location",
  value: "Karachi, Pakistan",
  source: "public",
  source_name: "Your resume",
};
const github: Row = {
  key: "location",
  value: "Berlin",
  source: "public",
  source_name: "Your GitHub profile",
};
const visitor = (
  city: string | null,
  country: string | null,
  timeZoneCountry: string | null = null,
): Visitor => ({ ip: { city, country }, timeZoneCountry });

describe("homeGuess", () => {
  it("prefers what the person typed, then the resume, then a public profile", () => {
    const everything = { written: "Doha", visitor: visitor("Dubai", "AE", "AE") };
    expect(homeGuess({ rows: [github, resume, told], ...everything })).toEqual({
      value: "Lahore",
      from: null,
    });
    expect(homeGuess({ rows: [github, resume], ...everything })).toEqual({
      value: "Karachi, Pakistan",
      from: "your resume",
    });
    expect(homeGuess({ rows: [github], ...everything })).toEqual({
      value: "Berlin",
      from: "your GitHub profile",
    });
  });

  it("then what they wrote about themselves", () => {
    expect(homeGuess({ rows: [], written: " Doha ", visitor: visitor("Dubai", "AE") })).toEqual({
      value: "Doha",
      from: FROM_WRITTEN,
    });
  });

  it("then the connection, city and country together when both are known", () => {
    expect(homeGuess({ rows: [], visitor: visitor("Dubai", "AE", "PK") })).toEqual({
      value: "Dubai, United Arab Emirates",
      from: FROM_CONNECTION,
    });
    expect(homeGuess({ rows: [], visitor: visitor(null, "PK") })).toEqual({
      value: "Pakistan",
      from: FROM_CONNECTION,
    });
    expect(homeGuess({ rows: [], visitor: visitor("Lahore", null) })).toEqual({
      value: "Lahore",
      from: FROM_CONNECTION,
    });
  });

  it("then only the country of the time zone", () => {
    expect(homeGuess({ rows: [], visitor: visitor(null, null, "PK") })).toEqual({
      value: "Pakistan",
      from: FROM_TIME_ZONE,
    });
  });

  it("skips empty rows, other keys and unknown country codes", () => {
    const rows: Row[] = [
      { key: "location", value: "  ", source: "public", source_name: "Your GitHub profile" },
      { key: "company", value: "Example Labs", source: "public", source_name: null },
    ];
    expect(homeGuess({ rows, visitor: visitor(null, "ZZ", "QQ") })).toBeNull();
    expect(homeGuess({ rows: [], visitor: null })).toBeNull();
    expect(homeGuess({ rows: [], visitor: visitor(" ", null, null) })).toBeNull();
  });

  it("tells a visitor guess from what the person or a source said", () => {
    expect(isVisitorGuess(homeGuess({ rows: [], visitor: visitor(null, "PK") }))).toBe(true);
    expect(isVisitorGuess(homeGuess({ rows: [], visitor: visitor(null, null, "PK") }))).toBe(true);
    expect(isVisitorGuess(homeGuess({ rows: [github] }))).toBe(false);
    expect(isVisitorGuess(null)).toBe(false);
  });
});

describe("visitorOffers", () => {
  it("offers a known city with its country", () => {
    expect(visitorOffers(visitor("Karachi", "PK"))).toEqual([
      { place: { kind: "city", name: "Karachi", country: "PK" }, source: "from your connection" },
    ]);
  });

  it("keeps the connection's country for a listed city name in another country", () => {
    expect(visitorOffers(visitor("London", "CA"))[0]?.place).toEqual({
      kind: "city",
      name: "London",
      country: "CA",
    });
  });

  it("offers an unlisted city as typed, and a city that names a country as that country", () => {
    expect(visitorOffers(visitor("Multan", "PK"))[0]?.place).toEqual({
      kind: "city",
      name: "Multan",
      country: "PK",
    });
    expect(visitorOffers(visitor("Singapore", "SG"))[0]?.place).toEqual({
      kind: "country",
      name: "Singapore",
      code: "SG",
    });
  });

  it("falls back to the connection's country, then the time zone's", () => {
    expect(visitorOffers(visitor(null, "AE"))).toEqual([
      {
        place: { kind: "country", name: "United Arab Emirates", code: "AE" },
        source: "from your connection",
      },
    ]);
    expect(visitorOffers(visitor(null, null, "PK"))).toEqual([
      {
        place: { kind: "country", name: "Pakistan", code: "PK" },
        source: "from your time zone",
      },
    ]);
    expect(visitorOffers(visitor(null, null, null))).toEqual([]);
    expect(visitorOffers(null)).toEqual([]);
  });
});

describe("withVisitorOffers", () => {
  const fromGithub: PlaceOffer = {
    place: { kind: "city", name: "Berlin", country: "DE" },
    source: "from GitHub",
  };

  it("keeps the step 1 offer and adds no guess beside it", () => {
    expect(withVisitorOffers([fromGithub], visitor("Karachi", "PK"))).toEqual([fromGithub]);
  });

  it("offers the visitor's place only when step 1 found none", () => {
    expect(withVisitorOffers([], visitor(null, null, "PK"))).toHaveLength(1);
    expect(withVisitorOffers([], null)).toEqual([]);
  });
});
