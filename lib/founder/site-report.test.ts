import { describe, expect, it } from "vitest";

import type { ProductSuggestion } from "@/lib/api-client/client";

import { alreadyGood, missingAnswers, siteAnswers } from "./site-report";

const said = (value: string) => ({ value, url: "https://acme.example/", quote: null });

describe("siteAnswers", () => {
  it("finds nothing in an empty read", () => {
    const answers = siteAnswers({} as ProductSuggestion);
    expect(missingAnswers(answers)).toHaveLength(4);
    expect(alreadyGood(answers)).toBeNull();
  });

  it("reports what the site says and what is missing", () => {
    const answers = siteAnswers({
      one_liner: said("Books for small shops"),
      who_pays: [said("Shop owners"), said("Accountants")],
      price: said("  "),
    } as unknown as ProductSuggestion);
    expect(answers.map((item) => item.value)).toEqual([
      "Books for small shops",
      "Shop owners, Accountants",
      null,
      null,
    ]);
    expect(missingAnswers(answers).map((item) => item.id)).toEqual(["price", "customer"]);
    expect(alreadyGood(answers)).toBe(
      "Already good: your site says what you do and who it is for.",
    );
  });

  it("uses the kinds of buyer when nobody is named as paying", () => {
    const [, who] = siteAnswers({
      segments: [{ name: "Clinics", why: "They book by phone" }],
    } as unknown as ProductSuggestion);
    expect(who.value).toBe("Clinics");
  });
});
