import { describe, expect, it } from "vitest";

import type { DiscoverChip } from "@/lib/api-client/client";

import {
  INITIAL_CHIPS,
  isPersonal,
  missingText,
  relevanceLabel,
  visibleChips,
} from "./discover-chips";

const chip = (slug: string, kind: DiscoverChip["kind"] = "role"): DiscoverChip => ({
  slug,
  label: slug,
  category: "profile",
  filters: {},
  kind,
  reason: "Your target role",
  relevance: "best",
});

const many = (n: number) => Array.from({ length: n }, (_, i) => chip(`c${i}`));

describe("visibleChips", () => {
  it("shows the first 8 and keeps their order", () => {
    const shown = visibleChips(many(12), false);
    expect(shown).toHaveLength(INITIAL_CHIPS);
    expect(shown.map((c) => c.slug)).toEqual(many(8).map((c) => c.slug));
  });

  it("shows everything once expanded", () => {
    expect(visibleChips(many(12), true)).toHaveLength(12);
  });

  it("shows all of a short list either way", () => {
    expect(visibleChips(many(3), false)).toHaveLength(3);
    expect(visibleChips([], false)).toEqual([]);
  });

  it("does not change the list it is given", () => {
    const list = many(12);
    visibleChips(list, false);
    expect(list).toHaveLength(12);
  });
});

describe("relevanceLabel", () => {
  it("names the three levels", () => {
    expect(relevanceLabel("best")).toBe("Best match");
    expect(relevanceLabel("good")).toBe("Good match");
    expect(relevanceLabel("explore")).toBe("Explore");
  });
});

describe("missingText", () => {
  it("reads as a sentence fragment", () => {
    expect(missingText([])).toBe("");
    expect(missingText(["skills"])).toBe("skills");
    expect(missingText(["target_roles", "skills"])).toBe("target roles and skills");
    expect(missingText(["location", "skills", "regions"])).toBe("location, skills and regions");
  });

  it("falls back to a readable name for a field it does not know", () => {
    expect(missingText(["new_field"])).toBe("new field");
  });
});

describe("isPersonal", () => {
  it("is false only for starter chips", () => {
    expect(isPersonal(chip("a", "skill"))).toBe(true);
    expect(isPersonal(chip("b", "starter"))).toBe(false);
  });
});
