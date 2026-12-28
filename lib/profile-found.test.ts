import { describe, expect, it } from "vitest";

import type { FoundSuggestion } from "@/lib/api-client/profile-found";

import { addable, foundSources, groupFound } from "./profile-found";

const item = (id: string, rest: Partial<FoundSuggestion> = {}): FoundSuggestion => ({
  id,
  kind: "detail",
  field: null,
  label: "Headline",
  value: "Founder",
  detail: null,
  current: null,
  source_name: "GitHub",
  source_url: null,
  ...rest,
});

describe("found for you", () => {
  it("keeps skills apart from the things read one by one", () => {
    const groups = groupFound([item("a"), item("b", { kind: "skill" })]);
    expect(groups.rows.map((row) => row.id)).toEqual(["a"]);
    expect(groups.skills.map((row) => row.id)).toEqual(["b"]);
  });

  it("never replaces written text when adding all", () => {
    expect(addable([item("a"), item("b", { current: "Engineer" })])).toEqual(["a"]);
  });

  it("names each source once", () => {
    const items = [
      item("a"),
      item("b", { source_name: "Gravatar" }),
      item("c"),
      item("d", { source_name: "Your website" }),
    ];
    expect(foundSources(items)).toBe("GitHub, Gravatar and your website");
    expect(foundSources([])).toBe("");
  });
});
