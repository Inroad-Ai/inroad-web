import { describe, expect, it } from "vitest";

import {
  checkAnswers,
  checkWanted,
  firstProduct,
  intentFromAnswers,
  productFromGoal,
  productNameFromGoal,
  wantedIntent,
  withWanted,
  type FirstProduct,
} from "./first-product";
import { isComplete } from "./product";

const answers = (change: Partial<FirstProduct> = {}): FirstProduct => ({
  ...firstProduct("Find customers for my invoicing tool", "Ledgerly"),
  ...change,
});

describe("productFromGoal", () => {
  it("takes the product from a 'for my' goal", () => {
    expect(productFromGoal("Find customers for my invoicing tool")).toBe("invoicing tool");
    expect(productFromGoal("i want customers for our CRM.")).toBe("CRM");
  });

  it("gives nothing when the goal does not name a product", () => {
    expect(productFromGoal("Find customers")).toBe("");
  });

  it("reads what is sold, and a named product with what it is", () => {
    expect(productFromGoal("I sell handmade rugs.")).toBe("handmade rugs");
    expect(productFromGoal("I want to sell to dentists")).toBe("");
    const named = "Find customers for Ledgerly, an invoicing tool";
    expect(productNameFromGoal(named)).toBe("Ledgerly");
    expect(productFromGoal(named)).toBe("invoicing tool");
    expect(productNameFromGoal("Find customers for our CRM")).toBe("");
    expect(productFromGoal("Find customers for our CRM")).toBe("CRM");
    expect(productNameFromGoal("Find customers for my invoicing tool")).toBe("");
  });
});

describe("firstProduct", () => {
  it("starts from the company found in step 1 and the goal", () => {
    const start = answers();
    expect(start.name).toBe("Ledgerly");
    expect(start.oneLiner).toBe("invoicing tool");
    expect(start.hasSite).toBe(true);
    expect(start.scope).toBe("worldwide");
  });

  it("takes the website and the name out of the sentence", () => {
    expect(firstProduct("Find customers for ledgerly.app", null).website).toContain("ledgerly.app");
    expect(firstProduct("Find customers for Ledgerly", null).name).toBe("Ledgerly");
  });
});

describe("checkAnswers", () => {
  it("needs a real web address when there is a site", () => {
    expect(checkAnswers(answers({ website: "not a site" })).website).toBeTruthy();
    expect(checkAnswers(answers({ website: "ledgerly.app" }))).toEqual({});
  });

  it("needs the short fields when there is no site", () => {
    const errors = checkAnswers(answers({ hasSite: false, name: "", oneLiner: "" }));
    expect(errors.name).toBeTruthy();
    expect(errors.oneLiner).toBeTruthy();
    expect(errors.buyers).toBeTruthy();
  });

  it("needs a country when the founder picked countries", () => {
    const errors = checkAnswers(answers({ website: "ledgerly.app", scope: "countries" }));
    expect(errors.countries).toBeTruthy();
  });
});

describe("intentFromAnswers", () => {
  it("saves only where when the site will be read", () => {
    const intent = intentFromAnswers(
      answers({ website: "ledgerly.app", scope: "countries", countries: ["PK"] }),
    );
    expect(intent.product).toBeNull();
    expect(intent.where).toEqual({ scope: "countries", countries: ["PK"], cities: [] });
    expect(isComplete(intent)).toBe(false);
  });

  it("builds a complete product from the short fields", () => {
    const intent = intentFromAnswers(
      answers({ hasSite: false, buyers: ["Small design agencies"], kind: "service" }),
    );
    expect(isComplete(intent)).toBe(true);
    expect(intent.product?.name).toBe("Ledgerly");
    expect(intent.product?.kind).toBe("service");
    expect(intent.product?.category).toBe("invoicing tool");
    expect(intent.customer_types[0]).toMatchObject({
      kind: "company",
      name: "Small design agencies",
      signals: ["invoicing tool"],
    });
    expect(intent.where?.scope).toBe("worldwide");
  });

  it("makes one kind of customer per buyer picked, skipping blanks", () => {
    const intent = intentFromAnswers(
      answers({ hasSite: false, buyers: ["Online stores", " ", "Law firms"] }),
    );
    expect(intent.customer_types.map((type) => type.name)).toEqual(["Online stores", "Law firms"]);
  });

  it("takes a one-line answer of 201 to 300 characters without blaming the buyers", () => {
    const oneLiner =
      `HvacX is an AI front desk for HVAC companies. ${"It answers customer enquiries, books visits and follows up. ".repeat(4)}`.trim();
    expect(oneLiner.length).toBeGreaterThan(200);
    expect(oneLiner.length).toBeLessThanOrEqual(300);
    const picked = answers({ hasSite: false, oneLiner, buyers: ["HVAC company owners"] });
    expect(checkAnswers(picked)).toEqual({});
    const intent = intentFromAnswers(picked);
    expect(isComplete(intent)).toBe(true);
    for (const sign of intent.customer_types[0].signals)
      expect(sign.length).toBeLessThanOrEqual(200);
    expect(intent.customer_types[0].signals[0]).toMatch(/^HvacX is an AI front desk/);
  });

  it("still asks for a shorter buyer when the buyer itself is too long", () => {
    const errors = checkAnswers(answers({ hasSite: false, buyers: ["x".repeat(201)] }));
    expect(errors.buyers).toBe("Keep each one under 200 characters.");
  });

  it("asks for a buyer when only blanks were given", () => {
    expect(checkAnswers(answers({ hasSite: false, buyers: [" "] })).buyers).toBeTruthy();
  });

  it("takes a one-liner over 200 characters without blaming the buyer", () => {
    const oneLiner = `An AI front desk for HVAC companies. ${"It answers customer questions. ".repeat(7)}`;
    expect(oneLiner.trim().length).toBeGreaterThan(200);
    expect(oneLiner.trim().length).toBeLessThanOrEqual(300);
    const long = answers({ hasSite: false, oneLiner, buyers: ["HVAC company owners"] });
    expect(checkAnswers(long)).toEqual({});
    const signals = intentFromAnswers(long).customer_types[0]?.signals ?? [];
    expect(signals.every((signal) => signal.length <= 200)).toBe(true);
  });

  it("still flags a buyer over 200 characters", () => {
    const buyer = "a".repeat(201);
    expect(checkAnswers(answers({ hasSite: false, buyers: [buyer] })).buyers).toBeTruthy();
  });
});

describe("local places in the short answers", () => {
  const clinics = (change: Partial<FirstProduct> = {}) =>
    answers({ hasSite: false, buyers: ["Dental clinics", "Law firms"], ...change });

  it("guesses the kind of each buyer, and the founder's pick wins", () => {
    expect(
      intentFromAnswers(
        clinics({ scope: "cities", countries: ["GB"], cities: ["London"] }),
      ).customer_types.map((type) => type.kind),
    ).toEqual(["place", "company"]);
    const picked = clinics({ buyerKinds: { "dental clinics": "company" } });
    expect(intentFromAnswers(picked).customer_types[0].kind).toBe("company");
    expect(checkAnswers(picked)).toEqual({});
  });

  it("asks for a city when a buyer is a local place", () => {
    expect(checkAnswers(clinics()).cities).toBeTruthy();
    expect(checkAnswers(clinics({ scope: "countries", countries: ["GB"] })).cities).toBeTruthy();
    expect(checkAnswers(clinics({ scope: "cities", countries: ["GB"] })).cities).toBeTruthy();
    expect(checkAnswers(clinics({ scope: "cities", cities: ["London"] })).countries).toBeTruthy();
    expect(
      checkAnswers(clinics({ scope: "cities", countries: ["GB"], cities: ["London"] })),
    ).toEqual({});
  });

  it("saves the cities, also when the site will be read", () => {
    const intent = intentFromAnswers(
      answers({ website: "ledgerly.app", scope: "cities", countries: ["GB"], cities: ["Leeds"] }),
    );
    expect(intent.where).toEqual({ scope: "cities", countries: ["GB"], cities: ["Leeds"] });
  });
});

describe("who the founder wants, before the site is read", () => {
  const wants = (change: Partial<FirstProduct>) => ({ ...firstProduct("", null), ...change });

  it("saves only the buyer they named", () => {
    const intent = wantedIntent(wants({ buyers: ["Companies that train software engineers"] }));
    expect(intent.product).toBeNull();
    expect(intent.customer_types).toMatchObject([
      {
        kind: "company",
        name: "Companies that train software engineers",
        signals: ["Companies that train software engineers"],
      },
    ]);
  });

  it("leaves the buyer to the website when they named none", () => {
    expect(wantedIntent(wants({})).customer_types).toEqual([]);
    expect(checkWanted(wants({}))).toEqual({});
  });

  it("asks for a city for a local place", () => {
    expect(checkWanted(wants({ buyers: ["Dental clinics"] })).cities).toBeTruthy();
    expect(
      checkWanted(
        wants({
          buyers: ["Dental clinics"],
          scope: "cities",
          countries: ["PK"],
          cities: ["Karachi"],
        }),
      ),
    ).toEqual({});
  });
});

describe("withWanted", () => {
  const saved = intentFromAnswers(
    answers({ hasSite: false, buyers: ["Accountants", "Dental clinics"] }),
  );

  it("puts the new buyer first and keeps the ones there were", () => {
    const next = withWanted(saved, { ...firstProduct("", null), buyers: ["Law firms"] });
    expect(next.customer_types.map((type) => type.name)).toEqual([
      "Law firms",
      "Accountants",
      "Dental clinics",
    ]);
    expect(next.product).toEqual(saved.product);
    expect(next.customer_types.slice(1)).toEqual(saved.customer_types);
  });

  it("does not list a buyer twice", () => {
    const next = withWanted(saved, { ...firstProduct("", null), buyers: ["dental clinics"] });
    expect(next.customer_types).toHaveLength(2);
    expect(next.customer_types[0].name).toBe("dental clinics");
  });

  it("changes only the place when no buyer is named", () => {
    const next = withWanted(saved, {
      ...firstProduct("", null),
      scope: "countries",
      countries: ["GB"],
    });
    expect(next.customer_types).toEqual(saved.customer_types);
    expect(next.where).toMatchObject({ scope: "countries", countries: ["GB"] });
  });
});
