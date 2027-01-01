import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { companyKey, customerHref, findCustomer } from "./customers";
import { bestCustomers } from "./home";
import { contactState, filterLeads, leadsFrom } from "./leads";
import { shownRun } from "./searches";
import {
  checked,
  foundLine,
  foundSoFar,
  inOrder,
  isChecking,
  liveCustomerHref,
  liveRun,
  POLL_MS,
  sameOrder,
  searchPollMs,
  steadyOrder,
} from "./live";

const customer = (name: string, rank: number, url: string | null = null): FounderCustomer => ({
  kind: "company",
  checking: false,
  checked: true,
  staff: 0,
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
    expect(foundSoFar(2, "investor", "investors")).toBe(
      "Still searching. 2 investors found so far.",
    );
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

  it("names the company while running and once finished", () => {
    expect(liveCustomerHref(run({}), acme)).toBe(
      "/companies/customers/2?run=run-1&company=acme.example",
    );
    expect(liveCustomerHref(run({ status: "completed" }), acme)).toBe(customerHref("run-1", acme));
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
    expect(liveCustomerHref(standIn, acme)).toBe(
      "/companies/customers/2?run=run-0&company=acme.example",
    );
  });

  it("opens the same company after its number changed, or when the search ended", () => {
    const moved = run({
      status: "completed",
      customers: [customer("Beta", 2), customer("Acme", 5)],
    });
    const found = findCustomer(moved, "2", "run-1", "acme.example");
    expect(found !== "replaced" && found.name).toBe("Acme");
  });

  it("opens the same company from an older search's link", () => {
    const list = run({ run_id: "run-2", customers: [customer("Beta", 1), customer("Acme", 7)] });
    const found = findCustomer(list, "2", "run-1", "acme.example");
    expect(found !== "replaced" && found.rank).toBe(7);
  });

  it("says replaced when the company left the list or an unnamed link is from another run", () => {
    const list = run({ customers: [customer("Beta", 1)] });
    expect(findCustomer(list, "1", "run-1", "acme.example")).toBe("replaced");
    expect(findCustomer(list, "1", "run-2")).toBe("replaced");
  });
});

describe("bestCustomers", () => {
  it("takes the best found so far by rank while no buyer is named yet", () => {
    const list = [customer("C", 3), customer("A", 1), customer("B", 2)];
    expect(bestCustomers(list, 2).map((c) => c.name)).toEqual(["A", "B"]);
    expect(bestCustomers([], 3)).toEqual([]);
  });
});

describe("companies still being checked", () => {
  const early = (name: string, rank: number, url: string | null = null): FounderCustomer => ({
    ...customer(name, rank),
    url,
    checking: true,
    found_by: ["web_search", "job_posts"],
  });

  it("tells them apart from checked ones", () => {
    const list = [customer("Acme", 1), early("Early Labs", 2)];
    expect(list.map(isChecking)).toEqual([false, true]);
    expect(checked(list).map((c) => c.name)).toEqual(["Acme"]);
  });

  it("says which search found one, in plain words", () => {
    expect(foundLine(early("Early Labs", 1))).toBe("Found through Web search, Job posts");
    expect(foundLine({ ...early("Early Labs", 1), found_by: [] })).toBeNull();
  });

  it("keeps a company's place when checking gives it a website", () => {
    const shown = steadyOrder([], [early("Early Labs", 1), customer("Acme", 2)]);
    const next = [
      customer("Acme", 1),
      customer("Early Labs", 2, "https://earlylabs.dev"),
      early("Newer", 3),
    ];
    expect(steadyOrder(shown, next)).toEqual(["earlylabs.dev", "acme.example", "company:newer"]);
  });

  it("never offers one to write to, and leaves it out of a filtered list", () => {
    const row = { ...early("Early Labs", 1), phone: "+92 300 1234567" };
    expect(contactState(row, null)).toBe("none");
    const leads = leadsFrom([row], [], "product");
    expect(filterLeads(leads, "any")).toHaveLength(1);
    expect(filterLeads(leads, "none")).toHaveLength(0);
  });

  it("puts checked companies first on Home", () => {
    const list = [early("Early Labs", 1), customer("Acme", 2)];
    expect(bestCustomers(list, 1).map((c) => c.name)).toEqual(["Acme"]);
  });
});

describe("how often a running search is read", () => {
  const created = "2026-12-28T10:00:00Z";
  const at = (seconds: number) => Date.parse(created) + seconds * 1000;

  it("is faster in the first 30 seconds", () => {
    expect(searchPollMs(created, at(5))).toBe(1500);
    expect(searchPollMs(created, at(31))).toBe(POLL_MS);
  });
});
