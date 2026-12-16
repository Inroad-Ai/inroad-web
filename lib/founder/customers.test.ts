import { describe, expect, it } from "vitest";

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import {
  customersCsv,
  customerStatus,
  firstSignal,
  leftOut,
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
  contact: { route: "none" },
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
    expect(customerStatus(customer({ contact: { route: "none", person: buyer } }))).toBe(
      "Researched",
    );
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
    customer({ customer_type: "a", contact: { route: "none", person: buyer } }),
    customer({ customer_type: "a" }),
  ];
  expect(segments(list, ["a", "b"])).toEqual([
    { id: "a", customers: 2, buyers: 1 },
    { id: "b", customers: 1, buyers: 0 },
  ]);
});
