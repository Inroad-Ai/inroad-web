import { describe, expect, it } from "vitest";

import type { FounderCustomer, ProductSuggestion } from "@/lib/api-client/client";

import { intentOf } from "./product";
import {
  companiesHeading,
  emailLabel,
  fewText,
  knownRows,
  noneTitle,
  pageName,
  resultsTitle,
  siteNotes,
  withoutHidden,
} from "./results";

const withEmail = (email: FounderCustomer["contact"]["email"]) => ({
  contact: { route: "email" as const, people_found: false, email },
});

describe("emailLabel", () => {
  it("is null without an address", () => {
    expect(emailLabel(withEmail(null))).toBeNull();
    expect(emailLabel(withEmail({ status: "not_found", shared_inbox: false }))).toBeNull();
  });

  it("says verified before published", () => {
    const email = { value: "a@x.example", shared_inbox: false, found_by: "website" as const };
    expect(emailLabel(withEmail({ ...email, status: "verified" }))?.label).toBe("Verified");
    expect(emailLabel(withEmail({ ...email, status: "not_checked" }))?.label).toBe("Published");
  });

  it("does not call a guessed address checked", () => {
    const email = { value: "a@x.example", shared_inbox: false };
    expect(emailLabel(withEmail({ ...email, status: "risky" }))?.label).toBe("Unsure");
    expect(emailLabel(withEmail({ ...email, status: "not_checked" }))?.label).toBe("Not checked");
  });
});

describe("headings", () => {
  it("counts only once the search has ended", () => {
    expect(resultsTitle("Fernlight", true, 8)).toBe("Finding customers for Fernlight");
    expect(resultsTitle("Fernlight", false, 0)).toBe("Finding customers for Fernlight");
    expect(resultsTitle("Fernlight", false, 1)).toBe("1 company fits exactly");
    expect(resultsTitle("Fernlight", false, 2)).toBe("2 companies fit exactly");
    expect(resultsTitle("Fernlight", false, 8)).toBe("8 companies with a reason to buy now");
    expect(companiesHeading(true, 8)).toBe("8 companies so far");
    expect(companiesHeading(false, 1)).toBe("1 company");
  });
});

describe("withoutHidden", () => {
  it("drops only the tapped kinds", () => {
    const rows = [{ customer_type: "a" }, { customer_type: "b" }];
    expect(withoutHidden(rows, new Set(["a"]))).toEqual([{ customer_type: "b" }]);
    expect(withoutHidden(rows, new Set())).toBe(rows);
  });
});

describe("knownRows", () => {
  it("leaves unknown rows empty", () => {
    expect(knownRows(null, String).every((row) => row.value === null)).toBe(true);
  });

  it("names the places", () => {
    const intent = intentOf({ where: { scope: "countries", countries: ["PK"], cities: [] } });
    expect(knownRows(intent, () => "Pakistan").find((r) => r.label === "Where")?.value).toBe(
      "Pakistan",
    );
  });
});

describe("sources", () => {
  const product = { one_liner: "Replays agents", price: "$49", works_with: [] };
  const intent = intentOf({ product });

  it("names the page only when the saved words are the site's", () => {
    const found = {
      one_liner: { value: "replays agents", url: "https://x.example/" },
      price: { value: "$99", url: "https://x.example/pricing" },
    } as unknown as ProductSuggestion;
    const rows = knownRows(intent, String, found);
    expect(rows[0].source).toBe("Home page");
    expect(rows[2].source).toBeNull();
  });

  it("says you told us only when nothing was read", () => {
    expect(knownRows(intent, String, null)[0].source).toBe("You told us");
    expect(knownRows(intent, String)[0].source).toBeNull();
  });

  it("reads a page name from the address", () => {
    expect(pageName("https://x.example/about/our-customers.html")).toBe("Our customers page");
    expect(pageName("not a link")).toBeNull();
  });
});

describe("missing results", () => {
  it("names the place only when the search had one", () => {
    expect(noneTitle("Pakistan")).toBe("No company in Pakistan fits all of this yet");
    expect(noneTitle(null)).toBe("No company fits all of this yet");
    expect(fewText("Pakistan", true)).toContain("Pakistan only");
    expect(fewText("Pakistan", false)).not.toContain("anywhere");
  });
});

describe("siteNotes", () => {
  it("warns about what the read did not find", () => {
    const found = { price: { value: "$49" } } as unknown as ProductSuggestion;
    expect(siteNotes(found).map((note) => note.ok)).toEqual([false, true, false]);
  });
});
