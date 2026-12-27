import { describe, expect, it } from "vitest";

import { researchIsBusy, waysToReach } from "./research";

describe("researchIsBusy", () => {
  it("is busy while the plan waits or runs", () => {
    expect(researchIsBusy("pending")).toBe(true);
    expect(researchIsBusy("running")).toBe(true);
  });
  it("is not busy when it ended, never ran or agents is off", () => {
    for (const s of ["completed", "failed", "none", "unavailable", undefined]) {
      expect(researchIsBusy(s)).toBe(false);
    }
  });
});

describe("waysToReach", () => {
  it("opens the message screen for a person with an address", () => {
    expect(waysToReach({ person_id: "p1", has_email: true })).toEqual({
      href: "/messages/new?person=p1",
      label: "Write a message",
    });
  });
  it("offers to look the address up when there is none", () => {
    expect(waysToReach({ person_id: "p1", has_email: false })).toEqual({
      href: "/messages/new?person=p1",
      label: "Find their email",
    });
  });
  it("offers nothing on a company or an API that does not name the person", () => {
    expect(waysToReach({ has_email: false })).toBeNull();
    expect(waysToReach({ person_id: null, has_email: true })).toBeNull();
  });
});
