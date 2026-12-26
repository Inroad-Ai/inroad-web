import { describe, expect, it } from "vitest";

import { isNeverContact, neverEntry, type NeverEntry } from "./do-not-contact";

describe("neverEntry", () => {
  it("reads an address", () => {
    expect(neverEntry(" Ana@Clinic.com ")).toEqual({ kind: "email", value: "ana@clinic.com" });
  });

  it("reads a domain, also from a pasted web address or an @ prefix", () => {
    for (const typed of ["acme.io", "@acme.io", "https://www.acme.io/team?x=1"]) {
      expect(neverEntry(typed)).toEqual({ kind: "domain", value: "acme.io" });
    }
  });

  it("refuses what would never match an address", () => {
    for (const typed of ["", "Ana Smith", "Acme", "ana@acme", "http://localhost"]) {
      expect(neverEntry(typed)).toBeNull();
    }
  });
});

describe("isNeverContact", () => {
  const list: NeverEntry[] = [
    { kind: "email", value: "sam@jobber.com" },
    { kind: "domain", value: "acme.com" },
  ];

  it("covers a listed address whatever its case, and every address at a listed domain", () => {
    expect(isNeverContact(list, "Sam@Jobber.com")).toBe(true);
    expect(isNeverContact(list, "anyone@acme.com")).toBe(true);
    expect(isNeverContact(list, "kim@jobber.com")).toBe(false);
  });

  it("covers a listed company with no address, by its site", () => {
    expect(isNeverContact(list, undefined, "https://www.acme.com/contact")).toBe(true);
    expect(isNeverContact(list, undefined, "https://other.com")).toBe(false);
    expect(isNeverContact(list, undefined, undefined)).toBe(false);
  });
});
