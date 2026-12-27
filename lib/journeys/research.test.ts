import { describe, expect, it } from "vitest";

import { researchIsBusy, shownFindings, waysToReach } from "./research";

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

describe("shownFindings", () => {
  const finding = {
    kind: "fact",
    name: "Harbour Hospital sponsors nurses",
    quote: "We sponsor visas",
    url: "https://www.harbour.example/visas",
    why: "You need a sponsor",
  };
  it("names the site each one came from and says why it matters", () => {
    expect(shownFindings([finding])).toEqual([
      {
        name: "Harbour Hospital sponsors nurses",
        detail: "You need a sponsor",
        href: "https://www.harbour.example/visas",
        source: "harbour.example",
      },
    ]);
  });
  it("falls back to the words on the page, and to who a person is", () => {
    const [fact, person] = shownFindings([
      { ...finding, why: null },
      { ...finding, kind: "person", name: "Ana", title: "Founder", org: "Volt Grid" },
    ]);
    expect(fact?.detail).toBe("We sponsor visas");
    expect(person?.name).toBe("Ana, Founder, Volt Grid");
  });
  it("leaves out one whose link is not a web page", () => {
    expect(shownFindings([{ ...finding, url: "javascript:alert(1)" }])).toEqual([]);
    expect(shownFindings(undefined)).toEqual([]);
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
