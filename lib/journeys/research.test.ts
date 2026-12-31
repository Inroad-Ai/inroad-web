import { describe, expect, it } from "vitest";

import {
  findingQuestion,
  mergeFindings,
  notListed,
  openFinding,
  researchIsBusy,
  researchSteps,
  resultsHeading,
  runOutcome,
  shownFindings,
  waysToReach,
  type SeenFinding,
} from "./research";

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
    has_email: false,
  };
  it("names the site each one came from and says why it matters", () => {
    expect(shownFindings([finding])).toEqual([
      {
        id: expect.stringMatching(/^harbour-hospital-sponsors-nurses~[a-z0-9]+$/),
        kind: "other",
        name: "Harbour Hospital sponsors nurses",
        role: "",
        detail: "You need a sponsor",
        quote: "We sponsor visas",
        href: "https://www.harbour.example/visas",
        source: "harbour.example",
        website: null,
        industry: null,
        personId: null,
        hasEmail: false,
      },
    ]);
  });
  it("falls back to the words on the page, and to who a person is", () => {
    const [fact, person] = shownFindings([
      { ...finding, why: null },
      { ...finding, kind: "person", name: "Ana", title: "Founder", org: "Volt Grid" },
    ]);
    expect(fact?.detail).toBe("We sponsor visas");
    expect(fact?.quote).toBeNull();
    expect(person).toMatchObject({ kind: "person", name: "Ana", role: "Founder, Volt Grid" });
  });
  it("gives a company's own site only when it is another page", () => {
    const company = { ...finding, kind: "company", industry: "Healthcare" };
    const [own, other, none] = shownFindings([
      { ...company, domain: "harbour.example" },
      { ...company, domain: "volt.example" },
      { ...company, domain: null },
    ]);
    expect(own).toMatchObject({ website: null, industry: "Healthcare" });
    expect(other?.website).toBe("https://volt.example");
    expect(none?.website).toBeNull();
  });
  it("leaves out one whose link is not a web page", () => {
    expect(shownFindings([{ ...finding, url: "javascript:alert(1)" }])).toEqual([]);
    expect(shownFindings(undefined)).toEqual([]);
  });
});

describe("mergeFindings", () => {
  const [a, b, c] = shownFindings(
    ["Ana", "Ben", "Cleo"].map((name) => ({
      kind: "person",
      name,
      quote: "Runs the grid team",
      url: `https://volt.example/${name}`,
      has_email: false,
    })),
  );
  it("shows what was there when the page opened without calling it new", () => {
    expect(mergeFindings([], [a, b], false).map((f) => [f.name, f.fresh])).toEqual([
      ["Ana", false],
      ["Ben", false],
    ]);
  });
  it("puts what arrives on top and keeps the earlier ones a new run no longer lists", () => {
    const shown = mergeFindings([], [a, b], false);
    const later = mergeFindings(shown, [c], true);
    expect(later.map((f) => [f.name, f.fresh])).toEqual([
      ["Cleo", true],
      ["Ana", false],
      ["Ben", false],
    ]);
  });
  it("keeps a row in place and takes what is newly known about it", () => {
    const shown = mergeFindings([], [a, b], true);
    const later = mergeFindings(shown, [{ ...b, personId: "p2" }, a], true);
    expect(later.map((f) => [f.name, f.personId, f.fresh])).toEqual([
      ["Ana", null, true],
      ["Ben", "p2", true],
    ]);
  });
  it("lists the same finding once", () => {
    expect(mergeFindings([], [a, a], true)).toHaveLength(1);
  });
});

describe("runOutcome", () => {
  it("counts what is new, and says so when nothing is", () => {
    expect(runOutcome("completed", 1)).toBe("Done. 1 new result, at the top of the list.");
    expect(runOutcome("completed", 0)).toBe("Done. Nothing new was found this time.");
  });
  it("never calls a run that failed done", () => {
    expect(runOutcome("failed", 2)).toContain("stopped early");
    expect(runOutcome("failed", 0)).toContain("did not finish");
  });
});

describe("findingQuestion", () => {
  it("names the finding and the page it came from", () => {
    const [ana] = shownFindings([
      {
        kind: "person",
        name: "Ana",
        title: "Founder",
        quote: "Runs the grid team",
        url: "https://volt.example/team",
        has_email: false,
      },
    ]);
    expect(findingQuestion(ana)).toBe(
      "Tell me more about Ana, Founder. How could they help with my goal, and what should I say first? We found this on https://volt.example/team",
    );
  });
});

describe("researchSteps", () => {
  const read = { label: "Reading pages", state: "done" as const };
  const look = { label: "Looking for people", state: "running" as const };

  it("shows a run between two steps as still going", () => {
    expect(researchSteps([read], true).map((s) => s.state)).toEqual(["done", "running"]);
  });
  it("leaves a run in the middle of a step, or before its first, as it is", () => {
    expect(researchSteps([read, look], true)).toEqual([read, look]);
    expect(researchSteps([], true)).toEqual([]);
  });
  it("does not leave a step open once the run is over", () => {
    expect(researchSteps([read, look], false).map((s) => s.state)).toEqual(["done", "failed"]);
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

describe("openFinding", () => {
  const seen = (id: string, fresh: boolean) => ({ id, fresh }) as SeenFinding;
  it("keeps the first of this run open while others join above it", () => {
    const old = seen("old", false);
    const first = seen("first", true);
    expect(openFinding([old], null)?.id).toBe("old");
    expect(openFinding([first, old], null)?.id).toBe("first");
    expect(openFinding([seen("second", true), first, old], null)?.id).toBe("first");
  });
  it("shows the one picked, unless the filter took it away", () => {
    const list = [seen("a", false), seen("b", false)];
    expect(openFinding(list, "b")?.id).toBe("b");
    expect(openFinding(list, "gone")?.id).toBe("a");
    expect(openFinding([], "b")).toBeNull();
  });
});

describe("resultsHeading", () => {
  const seen = (fresh: boolean) => ({ fresh }) as SeenFinding;
  it("counts only this run while it goes on, and everything after", () => {
    expect(resultsHeading([seen(false)], true)).toBe("Looking for the first results");
    expect(resultsHeading([seen(true), seen(false)], true)).toBe("1 result so far");
    expect(resultsHeading([seen(true), seen(false)], false)).toBe("2 results");
  });
});

describe("notListed", () => {
  it("leaves out what the page lists already, by its own name or the person's", () => {
    const seen = (name: string) => ({ name }) as SeenFinding;
    const results = [{ name: "Volt Grid", person: "Ana Climate", has_email: false }];
    const left = notListed([seen("volt grid"), seen("Ana Climate"), seen("Bo Solar")], results);
    expect(left.map((f) => f.name)).toEqual(["Bo Solar"]);
  });
});
