import { describe, expect, it } from "vitest";

import type { FounderCustomer } from "@/lib/api-client/client";

import {
  compareHref,
  comparedLeads,
  compareRows,
  countFilters,
  emailsHref,
  filterCompanies,
  foundDay,
  loosenOptions,
  NO_FILTERS,
  startHere,
  startReason,
  viewCounts,
} from "./companies";
import type { Lead } from "./leads";

const lead = (
  name: string,
  change: Partial<Lead> = {},
  customer: Partial<FounderCustomer> = {},
): Lead => ({
  contact: null,
  state: "none",
  stage: "not_started",
  customer: {
    kind: "company",
    name,
    url: `https://${name.toLowerCase()}.example`,
    customer_type: "hotels",
    why: `${name} is hiring`,
    rank: 1,
    proof: [],
    contact: { route: "none", people_found: false },
    checking: false,
    checked: true,
    staff: 0,
    ...customer,
  },
  ...change,
});

const person = {
  name: "Sam Lee",
  title: "Head of Support",
  source_url: "https://b.example/team",
  own_site: true,
};
const checked = {
  route: "email" as const,
  email: { value: "sam@b.example", status: "verified" as const, shared_inbox: false },
  person,
  people_found: true,
} as FounderCustomer["contact"];

const list = [
  lead("Alpha", { stage: "sent" }),
  lead("Bravo", { state: "ready" }, { rank: 2, contact: checked }),
  lead("Cedar", { stage: "replied" }, { rank: 3, customer_type: "banks" }),
];

describe("tabs and filters", () => {
  it("puts each company under one tab", () => {
    expect(viewCounts(list)).toEqual({ write: 1, waiting: 1, talking: 1, all: 3 });
  });

  it("applies every filter together", () => {
    const found = filterCompanies(list, { ...NO_FILTERS, type: "hotels", query: " bravo " });
    expect(found.map((each) => each.customer.name)).toEqual(["Bravo"]);
  });

  it("says what comes back when one filter goes", () => {
    const filters = { ...NO_FILTERS, view: "talking" as const, type: "hotels" };
    expect(filterCompanies(list, filters)).toEqual([]);
    expect(loosenOptions(list, filters, (id) => id)).toEqual([
      { key: "view", label: 'Only "Talking"', back: 2 },
      { key: "type", label: "Only hotels", back: 1 },
    ]);
  });
});

describe("foundDay", () => {
  it("names today and dates the rest", () => {
    const now = new Date("2026-12-28T12:00:00");
    expect(foundDay("2026-12-28T08:00:00", now)).toBe("Today");
    expect(foundDay("2026-12-16T08:00:00", now)).toBe("16 Dec");
    expect(foundDay(null, now)).toBe("");
  });
});

describe("emailsHref", () => {
  it("lists only the companies with a person to write to", () => {
    const started = (person_id: string) =>
      lead(person_id, { contact: { person_id } as unknown as Lead["contact"] });
    expect(emailsHref([started("p1"), lead("Alpha"), started("p2")])).toBe(
      "/messages?people=p1,p2&person=p1",
    );
    expect(emailsHref([lead("Alpha")])).toBeNull();
  });
});

describe("side by side", () => {
  it("compares the companies asked for, and falls back to the first ones", () => {
    const href = compareHref([list[2], list[0]]);
    const keys = new URL(href, "https://x.example").searchParams.getAll("company");
    expect(comparedLeads(list, keys).map((each) => each.customer.name)).toEqual(["Cedar", "Alpha"]);
    expect(comparedLeads(list, ["nothing"])).toHaveLength(3);
  });

  it("leaves out companies not read yet", () => {
    const rows = [...list, lead("Delta", {}, { checking: true })];
    expect(comparedLeads(rows, []).map((each) => each.customer.name)).not.toContain("Delta");
  });

  it("starts with the company that has a person and a checked email", () => {
    expect(startHere(list)).toBe(1);
    expect(startReason(list[1])).toBe("It has a named person and an email we checked.");
    expect(startReason(list[0])).toBe("The search ranked it highest of these.");
  });

  it("starts with the closest match before the easiest one to reach", () => {
    const fit = (rating: "strong" | "unclear") => ({ fit: { rating, score: 0, reasons: [] } });
    const reachable = { ...list[1], customer: { ...list[1].customer, ...fit("unclear") } };
    const close = { ...list[0], customer: { ...list[0].customer, ...fit("strong") } };
    expect(startHere([reachable, close])).toBe(1);
    expect(startReason(close)).toBe("It is one of your best matches.");
  });

  it("answers each question and marks the best", () => {
    const rows = compareRows(list, { competitors: [] });
    const row = (question: string) => rows.find((each) => each.question === question)!;
    expect(row("Who decides?").answers[1]).toBe("Sam Lee, Head of Support");
    expect(row("Who decides?").best).toEqual([1]);
    expect(row("Can you reach them?").answers[0]).toBe("No way in yet");
    expect(row("Can you reach them?").best).toEqual([1]);
    expect(row("How well do they fit?").answers[0]).toBe("Not rated yet");
    expect(row("Can they pay?").answers[0]).toBe("Size not on their website");
  });

  it("hides unticked fit ratings and failed checks", () => {
    const rated = [
      lead("Strong", {}, { fit: { rating: "strong", score: 80, reasons: [] } }),
      lead(
        "Weak",
        {},
        {
          fit: { rating: "partial", score: 10, reasons: [] },
          checks: [{ id: "person", label: "Person", result: "fail", reason: "" }],
        },
      ),
    ];
    const names = (filters: Partial<typeof NO_FILTERS>) =>
      filterCompanies(rated, { ...NO_FILTERS, ...filters }).map((each) => each.customer.name);
    expect(names({ hiddenFit: ["partial"] })).toEqual(["Strong"]);
    expect(names({ noFails: true })).toEqual(["Strong"]);
    expect(names({ hiddenSize: ["unknown"] })).toEqual([]);
    expect(names({ hiddenSize: ["large"] })).toEqual(["Strong", "Weak"]);
  });
});

describe("countFilters", () => {
  it("counts nothing for a fresh list, whatever the tab or the search says", () => {
    expect(countFilters({ ...NO_FILTERS, query: "bank" })).toEqual({ ticks: 0, all: 0 });
  });

  it("counts each tick taken away and each select that is set", () => {
    const count = countFilters({ ...NO_FILTERS, noFails: true, type: "hotels" });
    expect(count).toEqual({ ticks: 1, all: 2 });
  });
});
