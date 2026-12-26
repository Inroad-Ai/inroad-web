import { describe, expect, it } from "vitest";

import { whatsAppLink } from "@/lib/founder/customers";

import { linkedInSearch, reachableRow } from "./reachable";

describe("reachableRow", () => {
  it("counts an address or a profile", () => {
    expect(reachableRow({ email: "a@example.com", email_status: "valid" })).toBe(true);
    expect(reachableRow({ linkedin_url: "https://linkedin.com/in/a" })).toBe(true);
  });

  it("does not count a bounced address or nothing at all", () => {
    expect(reachableRow({ email: "a@example.com", email_status: "bounced" })).toBe(false);
    expect(reachableRow({ email: null, linkedin_url: null })).toBe(false);
    expect(reachableRow({})).toBe(false);
  });
});

describe("linkedInSearch", () => {
  it("searches the name with the company", () => {
    expect(linkedInSearch("Ada Lovelace", "Analytical & Co")).toContain(
      "keywords=Ada%20Lovelace%20Analytical%20%26%20Co",
    );
  });
});

describe("whatsAppLink", () => {
  it("needs a country code", () => {
    expect(whatsAppLink("+92 300 1234567")).toBe("https://wa.me/923001234567");
    expect(whatsAppLink("0300 1234567")).toBeNull();
    expect(whatsAppLink(undefined)).toBeNull();
  });
});
