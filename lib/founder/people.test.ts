import { describe, expect, it } from "vitest";

import type { FounderCustomer } from "@/lib/api-client/client";

import { foundWho, headlineOf, peopleOf } from "./facts";
import { bestFirst, isPotential } from "./match";
import { nextStep } from "./next-step";
import { filterPeople, NO_PEOPLE_FILTERS, personRows, placesOf, roleOf } from "./people";

const person = (name: string, title: string | null = null) => ({
  name,
  title,
  source_url: "https://acme.test/team",
  own_site: true,
});

const customer = (change: Partial<FounderCustomer> = {}): FounderCustomer => ({
  kind: "company",
  checking: false,
  checked: true,
  staff: 0,
  name: "Acme",
  url: "https://acme.test",
  customer_type: "clinics",
  why: "Hiring",
  rank: 1,
  proof: [],
  contact: {
    route: "email",
    person: person("Sam Lee", "Co-founder"),
    email: { value: "sam@acme.test", status: "verified", shared_inbox: false },
    people_found: true,
  },
  people: [person("Sam Lee", "Co-founder"), person("Ana Ruiz", "Head of Sales")],
  facts: { place: "Leeds" },
  ...change,
});

const noEmail = customer({
  name: "Beta",
  url: "https://beta.test",
  rank: 2,
  contact: { route: "none", person: person("Ola Berg", "Designer"), people_found: true },
  people: [],
  facts: null,
});

describe("people at a company", () => {
  it("puts the one to write to first and never lists them twice", () => {
    expect(peopleOf(customer()).map((each) => each.name)).toEqual(["Sam Lee", "Ana Ruiz"]);
    expect(foundWho(customer())).toBe("Found the co-founder and 1 more");
    expect(
      foundWho(customer({ contact: { route: "none", people_found: false }, people: [] })),
    ).toBe(null);
  });

  it("shows a headline only when it says more than the title", () => {
    expect(headlineOf({ title: "CEO", headline: "ceo" })).toBeNull();
    expect(headlineOf({ title: "CEO", headline: "Building calmer clinics" })).toBe(
      "Building calmer clinics",
    );
  });
});

describe("the People page", () => {
  const rows = personRows([noEmail, customer()], [], "prod");

  it("keeps one company's people together and only the first is written to", () => {
    expect(rows.map((row) => [row.person.name, row.first, row.others])).toEqual([
      ["Sam Lee", true, 1],
      ["Ana Ruiz", false, 1],
      ["Ola Berg", true, 0],
    ]);
  });

  it("filters by words, email, role and place", () => {
    const names = (change: object) =>
      filterPeople(rows, { ...NO_PEOPLE_FILTERS, ...change }).map((row) => row.person.name);
    expect(names({ query: "acme" })).toEqual(["Sam Lee", "Ana Ruiz"]);
    expect(names({ email: "yes" })).toEqual(["Sam Lee"]);
    expect(names({ email: "no", role: "other" })).toEqual(["Ola Berg"]);
    expect(names({ role: "head" })).toEqual(["Ana Ruiz"]);
    expect(names({ place: "Leeds" })).toEqual(["Sam Lee", "Ana Ruiz"]);
    expect(placesOf(rows)).toEqual(["Leeds"]);
  });

  it("reads a role from a title", () => {
    expect(roleOf("CEO and co-founder")).toBe("founder");
    expect(roleOf("VP Marketing")).toBe("head");
    expect(roleOf(null)).toBe("other");
  });
});

describe("nextStep", () => {
  it("sends the founder to the website when nobody was found", () => {
    const nobody = customer({ contact: { route: "none", people_found: false }, people: [] });
    expect(nextStep(nobody, null, true)).toMatchObject({
      kind: "page",
      label: "Open their website",
    });
  });

  it("offers writing only with an address", () => {
    expect(nextStep(customer(), null, false)).toEqual({ kind: "write", label: "Write to Sam" });
    expect(nextStep(noEmail, null, false).kind).toBe("connect");
    expect(nextStep(noEmail, null, true)).toEqual({ kind: "none", label: "No email found yet" });
    expect(nextStep(noEmail, { email: "ola@beta.test", status: "none" }, false).kind).toBe("write");
    expect(nextStep(noEmail, { email: null, status: "sent" }, false).kind).toBe("open");
  });

  it("falls back to their LinkedIn, then their page", () => {
    const linked = {
      ...person("Ola Berg"),
      links: [{ kind: "linkedin" as const, url: "https://www.linkedin.com/in/ola" }],
    };
    expect(
      nextStep({ ...noEmail, contact: { ...noEmail.contact, person: linked } }, null, true),
    ).toMatchObject({ kind: "page", label: "Message on LinkedIn" });
    expect(
      nextStep(
        customer({
          contact: {
            route: "contact_form",
            link: "https://acme.test/contact",
            people_found: false,
          },
        }),
        null,
        true,
      ),
    ).toMatchObject({ kind: "page", label: "Open contact page" });
  });
});

describe("who to start with", () => {
  const rated = (
    rating: "strong" | "good" | "partial" | "unclear",
    change: Partial<FounderCustomer> = {},
  ) => ({
    customer: customer({ fit: { rating, score: 1, reasons: [] }, ...change }),
    state: "none" as const,
  });

  it("puts the closest match first, then the one that can be reached", () => {
    const strong = rated("strong", { rank: 3 });
    const partial = rated("partial", { rank: 1 });
    const ready = { ...rated("strong", { rank: 4 }), state: "ready" as const };
    const unclear = { ...rated("unclear", { rank: 0 }), state: "ready" as const };
    expect(bestFirst([unclear, partial, strong, ready])).toEqual([ready, strong, partial, unclear]);
  });

  it("needs a close match and somebody to write to", () => {
    expect(isPotential(rated("strong"))).toBe(true);
    expect(isPotential(rated("partial"))).toBe(false);
    expect(isPotential(rated("strong", { contact: { route: "none", people_found: false } }))).toBe(
      false,
    );
    expect(isPotential(rated("strong", { checking: true }))).toBe(false);
  });
});
