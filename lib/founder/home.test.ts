import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { bestCustomers, homeCard } from "./home";
import type { FounderIntent } from "./product";

const incomplete: FounderIntent = {
  product: null,
  customer_types: [],
  where: null,
  exclude: { companies: [], kinds: [] },
};
const complete: FounderIntent = {
  product: {
    name: "Olostep",
    website: "https://olostep.com",
    one_liner: "Web data API",
    description: "Web data API",
    category: "Developer tools",
    features: [],
    works_with: [],
    price: null,
    kind: "software",
  },
  customer_types: [
    {
      id: "t1",
      kind: "company",
      name: "AI companies",
      description: "",
      signals: [],
      buyer_titles: [],
    },
  ],
  where: { scope: "worldwide", countries: [], cities: [] },
  exclude: { companies: [], kinds: [] },
};

function run(status: string, customers: unknown[] = []) {
  return { status, customers } as unknown as FounderRun;
}

describe("homeCard", () => {
  it("shows the customers when the search found some", () => {
    expect(homeCard(complete, run("completed", [{}]), false)).toBe("customers");
  });
  it("says so when a finished search found none", () => {
    expect(homeCard(complete, run("completed"), false)).toBe("empty");
  });
  it("shows the timer while a search is pending or running", () => {
    expect(homeCard(complete, run("pending"), false)).toBe("searching");
    expect(homeCard(complete, run("running"), false)).toBe("searching");
  });
  it("offers try again after a failed search", () => {
    expect(homeCard(complete, run("failed"), false)).toBe("failed");
  });
  it("offers find customers with a complete product and no search", () => {
    expect(homeCard(complete, null, false)).toBe("ready");
  });
  it("keeps the site step cards before any search", () => {
    expect(homeCard(complete, null, true)).toBe("site-step");
  });
  it("asks for the product when it is incomplete", () => {
    expect(homeCard(incomplete, null, false)).toBe("product-step");
  });
});

describe("bestCustomers", () => {
  const customer = (rank: number, person: boolean) =>
    ({
      rank,
      contact: { person: person ? { name: `Person ${rank}` } : null },
    }) as unknown as FounderCustomer;

  it("puts customers with a named buyer first, each group by rank", () => {
    const picked = bestCustomers(
      [customer(1, false), customer(2, true), customer(3, false), customer(4, true)],
      3,
    );
    expect(picked.map((c) => c.rank)).toEqual([2, 4, 1]);
  });

  it("keeps rank order when nobody is named", () => {
    expect(bestCustomers([customer(2, false), customer(1, false)], 3).map((c) => c.rank)).toEqual([
      1, 2,
    ]);
  });
});
