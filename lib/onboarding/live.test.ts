import { describe, expect, it } from "vitest";

import type { PrefillRow } from "@/lib/api-client/pending-paths";

import {
  arrivalMessage,
  arrivals,
  editedKeys,
  isLive,
  lookedLines,
  lookupSteps,
  mergeLookup,
  type LookupSource,
} from "./live";

const found = (key: PrefillRow["key"], value: string, source_name: string): PrefillRow => ({
  key,
  value,
  source: "public",
  source_name,
  basis: "likely",
});
const told = (key: PrefillRow["key"], value: string): PrefillRow => ({
  key,
  value,
  source: "told",
  basis: "told",
});

const GITHUB = "Your GitHub profile";
const SITE = "Your company's website";

const facts = (rows: PrefillRow[], name: string | null = null, about = "") => ({
  rows,
  name,
  about,
});

describe("isLive", () => {
  it("is true when the API lists sources, even none", () => {
    expect(isLive({ sources: [] })).toBe(true);
    expect(isLive({ sources: [{ key: "github", state: "reading", keys: [] }] })).toBe(true);
  });

  it("is false for an older API or no draft", () => {
    expect(isLive({})).toBe(false);
    expect(isLive(null)).toBe(false);
  });
});

describe("editedKeys", () => {
  const before = facts([found("location", "Lahore", GITHUB)], "Sam Rivera", "");

  it("names changed, added and removed rows", () => {
    expect(editedKeys(before, { rows: [told("location", "Karachi")] })).toEqual(["location"]);
    expect(editedKeys(before, { rows: [] })).toEqual(["location"]);
    expect(
      editedKeys(before, { rows: [found("location", "Lahore", GITHUB), told("role", "Designer")] }),
    ).toEqual(["role"]);
  });

  it("names the name and the bio when they change", () => {
    expect(editedKeys(before, { name: "Sam Rivera-Lee" })).toEqual(["name"]);
    expect(editedKeys(before, { about: "I design things" })).toEqual(["about"]);
  });

  it("ignores what did not change, including space around it", () => {
    expect(
      editedKeys(before, { rows: [told("location", " Lahore ")], name: "Sam Rivera" }),
    ).toEqual([]);
    expect(editedKeys(before, {})).toEqual([]);
  });
});

describe("mergeLookup", () => {
  const sources: LookupSource[] = [{ key: "github", state: "found", keys: ["location"] }];

  it("takes the newest rows, name, bio and sources when nothing was edited", () => {
    const latest = {
      ...facts([found("location", "Lahore", GITHUB)], "Sam Rivera", "I build tools"),
      sources,
    };
    expect(mergeLookup({ ...facts([]), sources: [] }, latest, new Set())).toEqual(latest);
  });

  it("keeps rows the person changed or removed, and their name", () => {
    const current = { ...facts([told("location", "Karachi")], "Sam R"), sources: [] };
    const latest = {
      ...facts(
        [found("location", "Lahore", GITHUB), found("company", "Example Labs", SITE)],
        "Samuel Rivera",
      ),
      sources,
    };
    const merged = mergeLookup(current, latest, new Set(["location", "name"]));
    expect(merged.rows).toEqual([
      found("company", "Example Labs", SITE),
      told("location", "Karachi"),
    ]);
    expect(merged.name).toBe("Sam R");

    const removed = mergeLookup({ ...facts([]), sources: [] }, latest, new Set(["company"]));
    expect(removed.rows.map((row) => row.key)).toEqual(["location"]);
  });

  it("never blanks a name or replaces a bio already on screen", () => {
    const merged = mergeLookup(
      { ...facts([], "Sam Rivera", "My own words"), sources: [] },
      { ...facts([], null, "A bio from GitHub"), sources },
      new Set(),
    );
    expect(merged.name).toBe("Sam Rivera");
    expect(merged.about).toBe("My own words");
  });

  it("keeps a bio the person cleared", () => {
    const merged = mergeLookup(
      { ...facts([]), sources: [] },
      { ...facts([], null, "A bio from GitHub"), sources },
      new Set(["about"]),
    );
    expect(merged.about).toBe("");
  });

  it("keeps the sources it had when the newest answer has none", () => {
    const merged = mergeLookup({ ...facts([]), sources }, facts([]), new Set());
    expect(merged.sources).toEqual(sources);
  });
});

describe("arrivals", () => {
  it("lists new and changed facts with their value", () => {
    const before = [found("location", "Lahore", GITHUB)];
    const after = [
      found("location", "Lahore", GITHUB),
      found("company", "Example Labs", SITE),
      found("github", "https://github.com/example", GITHUB),
    ];
    expect(arrivals(before, after)).toEqual({
      company: "Example Labs",
      github: "https://github.com/example",
    });
    expect(arrivals([found("role", "Engineer", SITE)], [found("role", "Designer", SITE)])).toEqual({
      role: "Designer",
    });
  });

  it("skips empty values and what the person typed", () => {
    expect(arrivals([], [found("role", "  ", SITE), told("location", "Karachi")])).toEqual({});
  });
});

describe("arrivalMessage", () => {
  it("says what arrived in a few words", () => {
    expect(arrivalMessage(["location", "github"], true)).toBe(
      "Found your name, location and 1 link.",
    );
    expect(arrivalMessage(["company"], false)).toBe("Found where you work.");
  });

  it("is empty when nothing arrived", () => {
    expect(arrivalMessage([], false)).toBe("");
  });
});

describe("lookedLines", () => {
  const rows = [
    found("location", "Lahore", GITHUB),
    found("website", "https://example.com", "Your website"),
  ];

  it("without sources lists only the places that returned facts", () => {
    expect(lookedLines(undefined, rows, null)).toEqual([
      { label: "GitHub", found: "Location", state: "found" },
      { label: "Your own website", found: "1 link", state: "found" },
    ]);
  });

  it("with sources lists each one and how far it got", () => {
    const sources: LookupSource[] = [
      { key: "google", state: "found", keys: ["name"] },
      { key: "company_site", state: "reading", keys: [] },
      { key: "github", state: "found", keys: ["name", "location", "about"] },
      { key: "gravatar", state: "nothing", keys: [] },
    ];
    expect(lookedLines(sources, rows, { skills: ["Go"] })).toEqual([
      { label: "Your Google account", found: "Your name", state: "found" },
      { label: "Your company website", found: "Reading now", state: "reading" },
      { label: "GitHub", found: "Your name, location and a short bio", state: "found" },
      { label: "Gravatar", found: "Nothing found", state: "nothing" },
      { label: "Your own website", found: "1 link", state: "found" },
      { label: "Your resume", found: "1 skill", state: "found" },
    ]);
  });

  it("falls back to the rows when a source gave no keys", () => {
    expect(lookedLines([{ key: "github", state: "found", keys: [] }], rows, null)[0]).toEqual({
      label: "GitHub",
      found: "Location",
      state: "found",
    });
    expect(lookedLines([{ key: "github", state: "waiting" }], [], null)).toEqual([
      { label: "GitHub", found: "Waiting", state: "waiting" },
    ]);
  });
});

describe("lookupSteps", () => {
  it("gives the shared loader one step per place, in order", () => {
    const sources: LookupSource[] = [
      { key: "google", state: "found", keys: ["name"] },
      { key: "gravatar", state: "nothing", keys: [] },
      { key: "company_site", state: "reading", keys: [] },
      { key: "github", state: "waiting", keys: [] },
    ];
    expect(lookupSteps(lookedLines(sources, [], null))).toEqual([
      {
        key: "Your Google account",
        label: "Your Google account",
        detail: "Your name",
        state: "done",
      },
      { key: "Gravatar", label: "Gravatar", detail: "Nothing found", state: "done" },
      {
        key: "Your company website",
        label: "Your company website",
        detail: "Reading now",
        state: "running",
      },
      { key: "GitHub", label: "GitHub", detail: "Waiting", state: "pending" },
    ]);
  });
});
