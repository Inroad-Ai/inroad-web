import { describe, expect, it } from "vitest";

import { addToText, fallbackSuggestions, unused } from "./suggest";

const rows = [
  { key: "role" as const, value: "Backend Engineer" },
  { key: "company" as const, value: "Northwind Labs" },
];

describe("fallbackSuggestions", () => {
  it("builds about only from the profile", () => {
    expect(fallbackSuggestions("about")).toEqual([]);
    expect(fallbackSuggestions("about", { rows })).toEqual([
      { text: "Backend Engineer at Northwind Labs", reason: "from your profile" },
    ]);
  });

  it("offers the role held now as a title", () => {
    expect(fallbackSuggestions("job_titles", { rows })).toEqual([
      { text: "Backend Engineer", reason: "from your profile" },
    ]);
    expect(fallbackSuggestions("job_titles")).toEqual([]);
  });

  it("offers why only once who is written, and never more than four", () => {
    expect(fallbackSuggestions("why")).toEqual([]);
    expect(fallbackSuggestions("why", { who: "Founders" }).length).toBeLessThanOrEqual(4);
    expect(fallbackSuggestions("goal").length).toBe(4);
    expect(fallbackSuggestions("industry")).toEqual([]);
  });
});

describe("addToText", () => {
  it("adds without replacing", () => {
    expect(addToText("", "A new job")).toBe("A new job");
    expect(addToText("I design apps", "A new job")).toBe("I design apps. A new job");
    expect(addToText("I design apps.", "A new job")).toBe("I design apps. A new job");
  });

  it("does not add the same thing twice", () => {
    expect(addToText("I want a new job", "a new job")).toBe("I want a new job");
  });
});

describe("unused", () => {
  it("hides suggestions already in the text or picked", () => {
    const items = [{ text: "Founders" }, { text: "Designers" }];
    expect(unused(items, "I want to meet founders")).toEqual([{ text: "Designers" }]);
    expect(unused(items, ["designers"])).toEqual([{ text: "Founders" }]);
  });
});
