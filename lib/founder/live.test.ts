import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { companyKey, customerHref, findCustomer } from "./customers";
import { bestCustomers } from "./home";
import { shownRun } from "./searches";
import { foundSoFar, inOrder, liveCustomerHref, liveRun, sameOrder, steadyOrder } from "./live";

const customer = (name: string, rank: number, url: string | null = null): FounderCustomer => ({
  kind: "company",
  name,
  url: url ?? `https://${name.toLowerCase()}.example`,
  customer_type: "t1",
  why: "",
  rank,
  proof: [],
  contact: { route: "none", people_found: false },
});

const run = (change: Partial<FounderRun>): FounderRun =>
  ({ run_id: "run-1", status: "running", customers: [], searches: [], ...change }) as FounderRun;

describe("liveRun", () => {
  it("shows a first search that has found someone", () => {
    const latest = run({ customers: [customer("Acme", 1)] });
    expect(liveRun(latest)).toBe(latest);
    expect(liveRun(run({ status: "pending", customers: [customer("Acme", 1)] }))).not.toBeNull();
  });

  it("keeps the progress view until the first customer arrives", () => {
    expect(liveRun(run({ customers: [] }))).toBeNull();
    expect(liveRun(run({ customers: undefined }))).toBeNull();
    expect(liveRun(null)).toBeNull();
  });

  it("leaves finished searches alone", () => {
    expect(liveRun(run({ status: "completed", customers: [customer("Acme", 1)] }))).toBeNull();
    expect(liveRun(run({ status: "failed", customers: [customer("Acme", 1)] }))).toBeNull();
  });

  it("shows only what a new search found so far, not the earlier list", () => {
    const rerun = run({
      customers: [
        { ...customer("New", 1), found_in: ["run-1"] },
        { ...customer("Both", 2), found_in: ["run-1", "run-0"] },
        { ...customer("Old", 3), found_in: ["run-0"] },
      ],
      searches: [{ run_id: "run-0", customers: 2, competitors: 0, investors: 0 }],
    } as Partial<FounderRun>);
    expect(liveRun(rerun)?.customers?.map((c) => c.name)).toEqual(["New", "Both"]);
    expect(foundSoFar(liveRun(rerun)?.customers?.length ?? 0)).toBe(
      "Still searching. 2 companies found so far.",
    );
  });

  it("keeps the progress view while a new search has found nothing new yet", () => {
    const rerun = run({
      customers: [{ ...customer("Old", 1), found_in: ["run-0"] }],
      searches: [{ run_id: "run-0", customers: 1, competitors: 0, investors: 0 }],
    } as Partial<FounderRun>);
    expect(liveRun(rerun)).toBeNull();
  });
});

describe("foundSoFar", () => {
  it("counts in plain words", () => {
    expect(foundSoFar(1)).toBe("Still searching. 1 company found so far.");
    expect(foundSoFar(6)).toBe("Still searching. 6 companies found so far.");
  });
});

describe("companyKey", () => {
  it("matches the same website however it is written", () => {
    const a = customer("Acme", 1, "https://www.Acme.example/");
    const b = customer("Acme Inc", 2, "acme.example");
    expect(companyKey(a)).toBe("acme.example");
    expect(companyKey(a)).toBe(companyKey(b));
    expect(companyKey(customer("Shop", 1, "https://mall.example/Shops/One/"))).toBe(
      "mall.example/shops/one",
    );
  });

  it("falls back to the kind and the name without a website", () => {
    expect(companyKey({ kind: "place", name: " Corner Cafe ", url: null })).toBe(
      "place:corner cafe",
    );
    expect(companyKey({ kind: "community", name: "Devs", url: "not a url" })).toBe(
      "community:devs",
    );
  });
});

describe("steadyOrder", () => {
  const a = customer("A", 1);
  const b = customer("B", 2);
  const c = customer("C", 3);

  it("starts in rank order", () => {
    expect(steadyOrder([], [c, a, b])).toEqual(["a.example", "b.example", "c.example"]);
  });

  it("keeps rows on screen in place when ranks change, and adds new ones below", () => {
    const shown = ["a.example", "b.example"];
    const later = [customer("C", 1), customer("B", 2), customer("A", 3)];
    expect(steadyOrder(shown, later)).toEqual(["a.example", "b.example", "c.example"]);
  });

  it("drops a company that left the list", () => {
    expect(steadyOrder(["a.example", "b.example"], [b, c])).toEqual(["b.example", "c.example"]);
  });

  it("lists a company found twice once", () => {
    expect(steadyOrder([], [a, customer("A again", 2, "https://a.example/")])).toEqual([
      "a.example",
    ]);
  });
});

describe("inOrder and sameOrder", () => {
  it("puts items in the given order and unknown ones last", () => {
    expect(inOrder(["x", "b", "a"], ["a", "b"], (item) => item)).toEqual(["a", "b", "x"]);
  });

  it("compares two orders", () => {
    expect(sameOrder(["a", "b"], ["a", "b"])).toBe(true);
    expect(sameOrder(["a", "b"], ["b", "a"])).toBe(false);
    expect(sameOrder(["a"], ["a", "b"])).toBe(false);
  });
});

describe("customer addresses while a search runs", () => {
  const acme = customer("Acme", 2);

  it("names the company while running and only the number once finished", () => {
    expect(liveCustomerHref(run({}), acme)).toBe(
      "/companies/customers/2?run=run-1&company=acme.example",
    );
    expect(liveCustomerHref(run({ status: "completed" }), acme)).toBe(customerHref("run-1", 2));
  });

  it("opens a new search's company in the earlier list the page shows meanwhile", () => {
    const rerun = run({
      searches: [{ run_id: "run-0", customers: 1, competitors: 0, investors: 0 }],
    } as Partial<FounderRun>);
    expect(liveCustomerHref(rerun, acme)).toBe(
      "/companies/customers/2?run=run-0&company=acme.example",
    );
    const standIn = shownRun({
      ...rerun,
      customers: [customer("Beta", 1), acme],
    });
    expect(standIn).not.toBeNull();
    if (!standIn) return;
    const found = findCustomer(standIn, "2", "run-0", "acme.example");
    expect(found !== "replaced" && found.name).toBe("Acme");
  });

  it("names the company in the earlier list while a new search moves its numbers", () => {
    const standIn = run({ run_id: "run-0", status: "completed" });
    expect(liveCustomerHref(standIn, acme, true)).toBe(
      "/companies/customers/2?run=run-0&company=acme.example",
    );
    expect(liveCustomerHref(standIn, acme, false)).toBe(customerHref("run-0", 2));
  });

  it("opens the same company after its number changed, or when the search ended", () => {
    const moved = run({
      status: "completed",
      customers: [customer("Beta", 2), customer("Acme", 5)],
    });
    const found = findCustomer(moved, "2", "run-1", "acme.example");
    expect(found !== "replaced" && found.name).toBe("Acme");
  });

  it("says replaced when the company left the list or the run is another", () => {
    const list = run({ customers: [customer("Beta", 1)] });
    expect(findCustomer(list, "1", "run-1", "acme.example")).toBe("replaced");
    expect(findCustomer(list, "1", "run-2", "beta.example")).toBe("replaced");
  });
});

describe("bestCustomers", () => {
  it("takes the best by rank", () => {
    const list = run({ customers: [customer("C", 3), customer("A", 1), customer("B", 2)] });
    expect(bestCustomers(list, 2).map((c) => c.name)).toEqual(["A", "B"]);
    expect(bestCustomers(run({ customers: undefined }), 3)).toEqual([]);
  });
});
