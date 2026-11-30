import { describe, expect, it } from "vitest";

import type { ResearchCoverage } from "@/lib/types";

import { cleanFailures, qualityChips } from "./data-quality";

function coverage(status: ResearchCoverage["status"], reason = "", items = 0): ResearchCoverage {
  return { status, reason, items, fresh_until: null };
}

describe("qualityChips with people_status", () => {
  const people = (chips: ReturnType<typeof qualityChips>) =>
    chips.find((chip) => chip.key === "people");

  it.each([
    ["found", "Found", "found"],
    ["none_listed", "Not found", "not_found"],
    ["no_page", "Not found", "not_found"],
    ["not_collected", "Not collected", "not_researched"],
    ["suppressed", "Not listed", "not_researched"],
    ["failed", "Failed", "failed"],
  ] as const)("%s reads %s", (state, label, status) => {
    const chips = qualityChips({ people: coverage("not_found") }, undefined, {
      state,
      reason: null,
    });
    expect(people(chips)).toMatchObject({ statusLabel: label, status });
  });

  it("overrides a contradicting coverage entry", () => {
    const chips = qualityChips({ people: coverage("found_verified", "", 3) }, undefined, {
      state: "none_listed",
      reason: "the pages read list nobody",
    });
    expect(people(chips)).toMatchObject({ statusLabel: "Not found", items: 0 });
    expect(people(chips)?.reason).not.toContain("the pages read list nobody");
  });

  it("keeps the coverage item count when people were found", () => {
    const chips = qualityChips({ people: coverage("not_found", "", 4) }, undefined, {
      state: "found",
      reason: null,
    });
    expect(people(chips)).toMatchObject({ statusLabel: "Found", items: 4 });
  });

  it("adds the chip when coverage has none, and leaves coverage alone without a status", () => {
    const added = qualityChips({}, undefined, { state: "failed", reason: "timeout" });
    expect(people(added)?.reason).toContain("Timeout.");
    const plain = qualityChips({ people: coverage("found_verified") }, undefined, null);
    expect(people(plain)).toMatchObject({ statusLabel: "Found" });
  });
});

describe("qualityChips", () => {
  it("is empty with nothing to show", () => {
    expect(qualityChips(undefined, undefined)).toEqual([]);
    expect(qualityChips({}, {})).toEqual([]);
  });

  it("maps each coverage status to plain wording", () => {
    const chips = qualityChips(
      {
        a: coverage("found_verified"),
        b: coverage("found_uncertain"),
        c: coverage("not_found"),
        d: coverage("not_researched"),
        e: coverage("collection_failed"),
      },
      undefined,
    );
    expect(Object.fromEntries(chips.map((chip) => [chip.key, chip.statusLabel]))).toEqual({
      a: "Found",
      b: "Uncertain",
      c: "Not found",
      d: "Not researched",
      e: "Failed",
    });
  });

  it("puts problems first, then sorts by name", () => {
    const chips = qualityChips(
      {
        products: coverage("found_verified"),
        news: coverage("collection_failed"),
        people: coverage("found_uncertain"),
        funding: coverage("found_verified"),
      },
      undefined,
    );
    expect(chips.map((chip) => chip.key)).toEqual(["news", "people", "funding", "products"]);
  });

  it("humanises category names and keeps the reason", () => {
    const [chip] = qualityChips({ open_roles: coverage("not_found", " No board. ", 0) }, undefined);
    expect(chip).toMatchObject({ label: "Open roles", reason: "No board.", tone: "faint" });
  });

  it("adds not_collected sources coverage does not cover", () => {
    const chips = qualityChips(
      { news: coverage("found_verified") },
      { news: "ignored", linkedin: "Not collected." },
    );
    expect(chips.map((chip) => chip.key).sort()).toEqual(["linkedin", "news"]);
    expect(chips.find((chip) => chip.key === "linkedin")).toMatchObject({
      status: "not_researched",
      reason: "Not collected.",
    });
  });

  it("falls back to not researched for an unknown status", () => {
    const [chip] = qualityChips(
      { x: { ...coverage("found_verified"), status: "odd" as never } },
      {},
    );
    expect(chip.status).toBe("not_researched");
  });
});

describe("cleanFailures", () => {
  it("drops blanks and repeats", () => {
    expect(cleanFailures([" news timed out ", "", "news timed out", "people"])).toEqual([
      "news timed out",
      "people",
    ]);
    expect(cleanFailures(undefined)).toEqual([]);
  });
});
