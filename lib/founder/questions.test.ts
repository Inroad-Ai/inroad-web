import { describe, expect, it } from "vitest";

import type { FounderIntent } from "./product";
import { openQuestions, withAnswer } from "./questions";

const intent: FounderIntent = {
  product: {
    name: "Fernlight",
    website: null,
    one_liner: "Replays what an AI agent did",
    description: "Replays an agent step by step.",
    category: "Support tools",
    features: [],
    works_with: [],
    price: null,
    kind: "software",
  },
  customer_types: [
    {
      id: "support",
      kind: "company",
      name: "Support teams",
      description: "Teams with AI agents",
      signals: ["Hiring"],
      buyer_titles: [],
    },
  ],
  where: { scope: "worldwide", countries: [], cities: [] },
  exclude: { companies: [], kinds: [] },
};

const ids = (value: FounderIntent, skipped: string[] = []) =>
  openQuestions(value, new Set(skipped)).map((q) => q.id);

describe("open questions", () => {
  it("asks the three most useful things that are missing", () => {
    expect(ids(intent)).toEqual(["buyers", "price", "customer"]);
  });

  it("moves on past skipped and answered questions", () => {
    const answered = withAnswer(intent, "price", "$49 a month")!;
    expect(ids(answered, ["buyers"])).toEqual(["customer", "countries", "tools"]);
  });

  it("does not ask for countries when local places need a city", () => {
    const places = {
      ...intent,
      customer_types: [{ ...intent.customer_types[0]!, kind: "place" as const }],
    };
    expect(ids(places, ["buyers", "price", "customer"])).toEqual(["tools"]);
  });

  it("asks nothing before there is a product", () => {
    expect(ids({ ...intent, product: null })).toEqual([]);
  });
});

describe("saving an answer", () => {
  it("adds buyer titles only where there are none", () => {
    const next = withAnswer(intent, "buyers", "Head of Support, CTO")!;
    expect(next.customer_types[0]!.buyer_titles).toEqual(["Head of Support", "CTO"]);
  });

  it("leaves out an existing customer and limits countries", () => {
    expect(withAnswer(intent, "customer", "Saltbox")!.exclude.companies).toEqual(["Saltbox"]);
    expect(withAnswer(intent, "countries", "GB,PK")!.where).toEqual({
      scope: "countries",
      countries: ["GB", "PK"],
      cities: [],
    });
  });

  it("ignores an empty answer", () => {
    expect(withAnswer(intent, "tools", " , ")).toBeNull();
  });
});
