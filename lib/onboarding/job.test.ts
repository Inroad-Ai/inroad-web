import { describe, expect, it } from "vitest";

import { titleChoices, toggleTitle, toggleWork, visibleRegions } from "./job";

describe("job choices", () => {
  it("lets remote, on-site and relocation be picked together, in a fixed order", () => {
    let work = toggleWork([], "relocation");
    work = toggleWork(work, "remote");
    work = toggleWork(work, "onsite");
    expect(work).toEqual(["remote", "onsite", "relocation"]);
    expect(toggleWork(work, "onsite")).toEqual(["remote", "relocation"]);
  });

  it("shows four regions on a phone, plus any picked", () => {
    expect(visibleRegions([], false).map((r) => r.value)).toEqual([
      "uae",
      "gulf_saudi",
      "europe",
      "uk",
    ]);
    expect(visibleRegions(["canada"], false).map((r) => r.value)).toContain("canada");
    expect(visibleRegions([], true)).toHaveLength(9);
  });

  it("offers titles without repeats", () => {
    expect(
      titleChoices(["Backend Engineer"], ["backend engineer ", null, "Platform Engineer"]),
    ).toEqual(["Backend Engineer", "Platform Engineer"]);
  });

  it("toggles a title regardless of case", () => {
    expect(toggleTitle(["Designer"], "designer")).toEqual([]);
    expect(toggleTitle(["Designer"], " Writer ")).toEqual(["Designer", "Writer"]);
  });
});
