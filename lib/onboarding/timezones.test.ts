import { describe, expect, it } from "vitest";

import { browserTimeZone, countryOfTimeZone } from "./timezones";

describe("countryOfTimeZone", () => {
  it("names the country of a known zone", () => {
    expect(countryOfTimeZone("Asia/Karachi")).toBe("PK");
    expect(countryOfTimeZone("Asia/Dubai")).toBe("AE");
    expect(countryOfTimeZone("Europe/London")).toBe("GB");
    expect(countryOfTimeZone("America/New_York")).toBe("US");
  });

  it("knows zone families that sit in one country", () => {
    expect(countryOfTimeZone("America/Argentina/Salta")).toBe("AR");
    expect(countryOfTimeZone("America/Indiana/Knox")).toBe("US");
    expect(countryOfTimeZone("Australia/Perth")).toBe("AU");
  });

  it("gives null for global, unknown or missing zones", () => {
    expect(countryOfTimeZone("UTC")).toBeNull();
    expect(countryOfTimeZone("Etc/GMT+5")).toBeNull();
    expect(countryOfTimeZone("Mars/Base")).toBeNull();
    expect(countryOfTimeZone("")).toBeNull();
    expect(countryOfTimeZone(null)).toBeNull();
  });
});

describe("browserTimeZone", () => {
  it("returns a zone name or null, never throws", () => {
    const zone = browserTimeZone();
    expect(zone === null || typeof zone === "string").toBe(true);
  });
});
