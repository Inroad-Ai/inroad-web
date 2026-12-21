import { describe, expect, it } from "vitest";

import { neverEntry } from "./do-not-contact";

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
