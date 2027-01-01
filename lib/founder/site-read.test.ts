import { describe, expect, it } from "vitest";

import type { ProductSuggestion } from "@/lib/api-client/client";

import { checkForm, emptyCustomerType, formFrom } from "./product";
import { fillFromSite, productName, segmentTypes, siteRows, siteSource } from "./site-read";

const URL = "https://olostep.com/";
const FOUND: ProductSuggestion = {
  name: { value: "Olostep", quote: "Olostep", url: URL },
  one_liner: { value: "A web scraping API for AI", quote: "The web scraping API for AI", url: URL },
  price: { value: "From $9 a month", quote: "Plans start at $9", url: URL },
  kind: "software",
  features: [{ value: "Batch scraping", quote: "Batch scraping", url: URL }],
  who_pays: [{ value: "CTO", quote: "", url: "" }],
  customers_named: [{ value: "Merchkit", quote: "Merchkit", url: URL }],
  segments: [{ name: "AI agent builders", why: "They need live web data", quote: "", url: "" }],
};

const empty = () =>
  formFrom({
    product: null,
    customer_types: [],
    where: null,
    exclude: { companies: [], kinds: [] },
  });

describe("siteRows", () => {
  it("shows each row with its page, or as IntroLee's judgement", () => {
    const rows = siteRows(FOUND);

    expect(rows.find((row) => row.label === "Price")).toMatchObject({ url: URL });
    expect(rows.find((row) => row.label === "Who pays")).toMatchObject({ value: "CTO", url: null });
    expect(rows.at(-1)).toMatchObject({ label: "Could buy it", url: null });
  });
});

describe("fillFromSite", () => {
  it("fills every required field from a site that gave no one-liner or segments", () => {
    const thin: ProductSuggestion = {
      name: { value: "Olostep", quote: "", url: URL },
      description: {
        value: "Everything an AI agent needs to search and scrape the web. One API.",
        quote: "",
        url: URL,
      },
      category: { value: "Web Data Infrastructure", quote: "", url: URL },
      kind: "software",
    };
    const form = fillFromSite(empty(), thin, URL);

    expect(form.oneLiner).toBe("Everything an AI agent needs to search and scrape the web.");
    expect(form.customerTypes[0].name).toBe("Buyers of Web Data Infrastructure");
    expect(checkForm(form)).toEqual({});
  });

  it("starts with one kind of buyer when the site names several", () => {
    const several: ProductSuggestion = {
      ...FOUND,
      segments: [
        ...(FOUND.segments ?? []),
        { name: "University students", why: "They learn to code", quote: "", url: "" },
      ],
    };

    expect(fillFromSite(empty(), several, URL).customerTypes.map((type) => type.name)).toEqual([
      "AI agent builders",
    ]);
  });

  it("names the product after its site when the site never says the name", () => {
    expect(fillFromSite(empty(), {}, "https://www.ledgerly.app/").name).toBe("ledgerly.app");
  });

  it("fills an empty form and leaves named customers out of the search", () => {
    const form = fillFromSite(empty(), FOUND, URL);

    expect(form).toMatchObject({
      name: "Olostep",
      website: URL,
      oneLiner: "A web scraping API for AI",
      description: "A web scraping API for AI",
      price: "From $9 a month",
      features: ["Batch scraping"],
      excludeCompanies: ["Merchkit"],
    });
    expect(form.customerTypes[0]).toMatchObject({
      name: "AI agent builders",
      signals: "They need live web data",
      buyerTitles: ["CTO"],
    });
  });

  it("never replaces what the founder typed", () => {
    const typed = {
      ...empty(),
      name: "My name",
      price: "Free",
      customerTypes: [{ ...emptyCustomerType(), name: "Shops", description: "Small shops" }],
    };

    const form = fillFromSite(typed, FOUND, URL);

    expect(form.name).toBe("My name");
    expect(form.price).toBe("Free");
    expect(form.customerTypes.map((type) => type.name)).toEqual(["Shops"]);
  });
});

describe("siteSource", () => {
  const rows = [
    { label: "Price", value: "$29 a month", url: "https://x.app/pricing", quote: null },
  ];

  it("finds the page a saved value was read from", () => {
    expect(siteSource(rows, "Price", " $29 A month")?.url).toBe("https://x.app/pricing");
  });

  it("treats a changed or empty value as typed by the founder", () => {
    expect(siteSource(rows, "Price", "$39 a month")).toBeNull();
    expect(siteSource(rows, "Price", "")).toBeNull();
  });
});

describe("productName", () => {
  it("keeps a name", () => {
    expect(productName(" Olostep ")).toBe("Olostep");
  });

  it("refuses a headline or a paragraph", () => {
    expect(productName("Olostep is the web data API. It reads any page for your agents.")).toBe("");
    expect(productName("The easiest way to schedule every meeting across your whole team")).toBe(
      "",
    );
    expect(productName("Scheduling\nfor teams")).toBe("");
  });

  it("falls back to the site's address", () => {
    const long = "We help every sales team book more meetings with less effort each week";
    const form = fillFromSite(
      empty(),
      { ...FOUND, name: { value: long, quote: long, url: URL } },
      URL,
    );
    expect(form.name).toBe("olostep.com");
    expect(siteRows({ ...FOUND, name: { value: long, quote: long, url: URL } })).not.toContainEqual(
      expect.objectContaining({ label: "Product name" }),
    );
  });
});

describe("kinds of customer from a site", () => {
  it("guesses each suggested buyer's kind instead of calling every one a company", () => {
    const found: ProductSuggestion = {
      ...FOUND,
      segments: [
        { name: "Dental clinics", why: "They book patients by phone", quote: "", url: "" },
        { name: "Dentist meetups", why: "They share tools", quote: "", url: "" },
        { name: "AI agent builders", why: "They need live web data", quote: "", url: "" },
      ],
    };
    expect(segmentTypes(found).map((type) => type.kind)).toEqual(["place", "community", "company"]);
    expect(fillFromSite(empty(), found, URL).customerTypes[0].kind).toBe("place");
  });

  it("leaves a site with a place buyer waiting for a city before it searches", () => {
    const found: ProductSuggestion = {
      ...FOUND,
      segments: [{ name: "Dental clinics", why: "They book patients", quote: "", url: "" }],
    };
    expect(checkForm(fillFromSite(empty(), found, URL)).cities).toBeTruthy();
  });
});
