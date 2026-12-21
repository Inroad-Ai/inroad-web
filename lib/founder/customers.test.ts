import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import {
  customerHref,
  customersCsv,
  customerStatus,
  findCustomer,
  firstSignal,
  leftOut,
  positionOf,
  segments,
  typeNamer,
  waysToReach,
  webLink,
} from "./customers";

const customer = (change: Partial<FounderCustomer> = {}): FounderCustomer => ({
  kind: "company",
  name: "Acme",
  url: "https://acme.test",
  customer_type: "bootcamps",
  why: "Teaches Docker",
  rank: 1,
  proof: [{ quote: 'We "love" labs', url: "https://acme.test/jobs" }],
  contact: { route: "none", people_found: false },
  ...change,
});

describe("waysToReach", () => {
  it("puts the email first and says how sure it is", () => {
    const ways = waysToReach(
      customer({
        phone: "+92 300 1234567",
        contact: {
          route: "email",
          email: { value: "sam@acme.test", status: "risky", shared_inbox: false },
          link: "https://acme.test/contact",
          people_found: false,
        },
      }),
    );
    expect(ways.map((way) => way.href)).toEqual([
      "mailto:sam@acme.test",
      "https://acme.test/contact",
      "tel:+923001234567",
    ]);
    expect(ways[0].note).toBe("May bounce");
  });

  it("shows nothing when nothing was found", () => {
    expect(waysToReach(customer())).toEqual([]);
  });
});

it("only web addresses become links", () => {
  expect(webLink("javascript:alert(1)")).toBeNull();
  expect(webLink("https://acme.test")).toBe("https://acme.test");
});

it("lists why names were left out, most first", () => {
  const run = { stats: { removed: { giants: 2, chains: 0, not_a_fit: 5 } } } as FounderRun;
  expect(leftOut(run)).toEqual([
    { reason: "not a fit", count: 5 },
    { reason: "very large companies", count: 2 },
  ]);
});

describe("customersCsv", () => {
  it("quotes text and names the customer type", () => {
    const csv = customersCsv([customer()], typeNamer([{ id: "bootcamps", name: "Bootcamps" }]));
    const [head, row] = csv.split("\r\n");
    expect(head).toContain('"Name","Kind","Customer type"');
    expect(row).toContain('"Bootcamps"');
    expect(row).toContain('"We ""love"" labs"');
  });

  it("never lets text from a website run as a spreadsheet formula", () => {
    const csv = customersCsv([customer({ name: '=HYPERLINK("http://x.test")' })], (id) => id);
    expect(csv).toContain(`"'=HYPERLINK(`);
  });
});

it("a deleted customer type still reads well", () => {
  expect(typeNamer([])("ai-sales-tools")).toBe("Ai sales tools");
});

const buyer = {
  name: "Sam Lee",
  title: "CTO",
  source_url: "https://acme.test/team",
  own_site: true,
};

describe("customerStatus", () => {
  it("asks to find a buyer when nobody is named", () => {
    expect(customerStatus(customer())).toBe("Find buyer");
    expect(
      customerStatus(customer({ contact: { route: "none", person: buyer, people_found: false } })),
    ).toBe("Researched");
  });
});

describe("firstSignal", () => {
  it("cuts a long quote at a word", () => {
    const long = customer({ proof: [{ quote: "word ".repeat(40), url: "https://acme.test" }] });
    const signal = firstSignal(long, 20) ?? "";
    expect(signal.endsWith("word…")).toBe(true);
    expect(signal.length).toBeLessThanOrEqual(21);
  });

  it("is empty without proof", () => {
    expect(firstSignal(customer({ proof: [] }))).toBeNull();
  });
});

it("counts customers and named buyers per segment, in the saved order", () => {
  const list = [
    customer({ customer_type: "b" }),
    customer({
      customer_type: "a",
      contact: { route: "none", person: buyer, people_found: false },
    }),
    customer({ customer_type: "a" }),
  ];
  expect(segments(list, ["a", "b"])).toEqual([
    { id: "a", customers: 2, buyers: 1 },
    { id: "b", customers: 1, buyers: 0 },
  ]);
});

describe("customer pages", () => {
  const run = {
    run_id: "run-2",
    customers: [
      customer({ rank: 3, name: "C" }),
      customer({ rank: 1, name: "A" }),
      customer({ rank: 2, name: "B" }),
    ],
  } as unknown as FounderRun;

  it("makes an address that carries the run", () => {
    expect(customerHref("run-2", 3)).toBe("/companies/customers/3?run=run-2");
  });

  it("finds the customer of the same run by rank", () => {
    const found = findCustomer(run, "2", "run-2");
    expect(found !== "replaced" && found.name).toBe("B");
  });

  it("says replaced for another run, a missing run, or a rank not in the list", () => {
    expect(findCustomer(run, "2", "run-1")).toBe("replaced");
    expect(findCustomer(run, "2", null)).toBe("replaced");
    expect(findCustomer(run, "9", "run-2")).toBe("replaced");
    expect(findCustomer(run, "two", "run-2")).toBe("replaced");
  });

  it("gives the neighbours in rank order, not list order", () => {
    const [first, second, third] = [1, 2, 3].map((rank) => {
      const found = findCustomer(run, String(rank), "run-2");
      if (found === "replaced") throw new Error("missing");
      return positionOf(run, found);
    });
    expect([first.place, first.previous, first.next?.name]).toEqual([1, null, "B"]);
    expect([second.previous?.name, second.next?.name]).toEqual(["A", "C"]);
    expect([third.place, third.total, third.next]).toEqual([3, 3, null]);
  });
});
