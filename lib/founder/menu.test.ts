import { describe, expect, it } from "vitest";

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import { barHeights, founderMenuCounts } from "./menu";

const contact = (status: FounderContact["status"], product_id = "p1") =>
  ({ status, product_id }) as unknown as FounderContact;

const run = { customers: [{}, {}] as unknown as FounderCustomer[] };

describe("founderMenuCounts", () => {
  it("counts only the product on screen", () => {
    const counts = founderMenuCounts(
      run,
      [contact("draft"), contact("replied"), contact("draft", "p2")],
      "p1",
    );
    expect(counts.companies).toBe(2);
    expect(counts.emails).toBe(1);
    expect(counts.deals.map((deal) => deal.count)).toEqual([1, 0, 1, 0, 0]);
    expect(counts.progress).toBe("2 companies found, 1 answered");
  });

  it("moves a card on for a booked call and counts a yes as a customer", () => {
    const person = (person_id: string) =>
      ({ person_id, customer_key: person_id, product_id: "p1", status: "replied" }) as never;
    const call = { starts_at: "2027-01-06T15:00:00Z", meeting_status: "planned" as const };
    const counts = founderMenuCounts(run, [person("a"), person("b")], "p1", [
      { ...call, person_id: "a", result: null },
      { ...call, person_id: "b", result: "won" },
    ]);
    expect(counts.deals.map((deal) => deal.count)).toEqual([0, 0, 0, 1, 1]);
    expect(counts.customers).toBe(1);
    expect(counts.progress).toBe("1 of 10 customers");
  });

  it("says the pipeline started today before anything is found", () => {
    expect(founderMenuCounts(null, [], "p1").progress).toBe("Started today");
  });
});

describe("barHeights", () => {
  it("scales each bar to the tallest", () => {
    expect(barHeights([4, 2, 0])).toEqual([4, 2, 0]);
    expect(barHeights([0, 0])).toEqual([0, 0]);
  });
});
