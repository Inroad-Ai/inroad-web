import { describe, expect, it } from "vitest";

import { ipPlaceFromHeaders, NO_IP_PLACE, parseIpPlace } from "./geo";

const headers = (values: Record<string, string>) => new Headers(values);

describe("ipPlaceFromHeaders", () => {
  it("reads the city URL-decoded and the country code", () => {
    expect(
      ipPlaceFromHeaders(
        headers({ "x-vercel-ip-city": "S%C3%A3o%20Paulo", "x-vercel-ip-country": "BR" }),
      ),
    ).toEqual({ city: "São Paulo", country: "BR" });
  });

  it("gives nulls when the host adds no headers", () => {
    expect(ipPlaceFromHeaders(headers({}))).toEqual(NO_IP_PLACE);
  });

  it("upper-cases the country and drops anything that is not a two-letter code", () => {
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-country": "pk" })).country).toBe("PK");
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-country": "PAK" })).country).toBeNull();
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-country": "XX" })).country).toBeNull();
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-country": "1A" })).country).toBeNull();
  });

  it("treats a malformed, blank or very long city as none", () => {
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-city": "%E0%A4%A" })).city).toBeNull();
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-city": "%20%20" })).city).toBeNull();
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-city": "a".repeat(101) })).city).toBeNull();
  });

  it("reads a plus as a space and removes control characters", () => {
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-city": "New+York" })).city).toBe("New York");
    expect(ipPlaceFromHeaders(headers({ "x-vercel-ip-city": "Kar%0Aachi" })).city).toBe("Kar achi");
  });
});

describe("parseIpPlace", () => {
  it("keeps a well-formed body", () => {
    expect(parseIpPlace({ city: " Lahore ", country: "pk" })).toEqual({
      city: "Lahore",
      country: "PK",
    });
  });

  it("reads anything unexpected as no place", () => {
    expect(parseIpPlace(null)).toEqual(NO_IP_PLACE);
    expect(parseIpPlace("Lahore")).toEqual(NO_IP_PLACE);
    expect(parseIpPlace({ city: 4, country: ["PK"] })).toEqual(NO_IP_PLACE);
    expect(parseIpPlace({ city: "", country: "Pakistan" })).toEqual(NO_IP_PLACE);
  });
});
