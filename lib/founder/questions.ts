/** The questions whose answers would most improve the next search, taken from what the
 * saved product does not say yet, and how each answer is saved on it. */

import { needsCity, type FounderIntent } from "./product";

export type QuestionId = "buyers" | "price" | "customer" | "countries" | "tools";

export interface Question {
  id: QuestionId;
  title: string;
  why: string;
  placeholder: string;
  /** The button that says there is nothing to add. */
  skip: string;
}

const QUESTIONS: Question[] = [
  {
    id: "buyers",
    title: "Who do you write to there?",
    why: "We look for that person at each company",
    placeholder: "For example: Head of Support",
    skip: "Not sure yet",
  },
  {
    id: "price",
    title: "What does it cost?",
    why: "It helps us pick companies that can pay it",
    placeholder: "For example: $49 a month",
    skip: "Not set yet",
  },
  {
    id: "customer",
    title: "Who is already your customer?",
    why: "We leave them out of your list",
    placeholder: "For example: Saltbox Retail",
    skip: "Nobody yet",
  },
  {
    id: "countries",
    title: "Which countries can you serve?",
    why: "We look only where you can sell",
    placeholder: "",
    skip: "Anywhere",
  },
  {
    id: "tools",
    title: "Which tools does it work with?",
    why: "Companies that use them fit better",
    placeholder: "For example: Zendesk, Intercom",
    skip: "None",
  },
];

const MAX_SHORT = 200;

function isMissing(intent: FounderIntent, id: QuestionId): boolean {
  const product = intent.product;
  if (!product) return false;
  switch (id) {
    case "buyers":
      return intent.customer_types.some((type) => type.buyer_titles.length === 0);
    case "price":
      return !product.price;
    case "customer":
      return intent.exclude.companies.length === 0;
    case "countries":
      // Local places are found city by city, so a country alone would not do.
      return (
        (!intent.where || intent.where.scope === "worldwide") &&
        !needsCity({
          customerTypes: intent.customer_types.map((type) => ({
            ...type,
            key: type.id,
            signals: "",
            buyerTitles: type.buyer_titles,
          })),
        })
      );
    case "tools":
      return product.works_with.length === 0;
  }
}

export function openQuestions(
  intent: FounderIntent,
  skipped: ReadonlySet<string>,
  max = 3,
): Question[] {
  return QUESTIONS.filter((q) => !skipped.has(q.id) && isMissing(intent, q.id)).slice(0, max);
}

const list = (value: string, max: number) =>
  value
    .split(",")
    .map((item) => item.trim().slice(0, MAX_SHORT))
    .filter(Boolean)
    .slice(0, max);

/** The product with the answer saved on it; for countries `value` is comma separated codes.
 * Null when the answer is empty. */
export function withAnswer(
  intent: FounderIntent,
  id: QuestionId,
  value: string,
): FounderIntent | null {
  const product = intent.product;
  const items = list(value, 30);
  if (!product || items.length === 0) return null;
  switch (id) {
    case "buyers":
      return {
        ...intent,
        customer_types: intent.customer_types.map((type) =>
          type.buyer_titles.length ? type : { ...type, buyer_titles: items.slice(0, 10) },
        ),
      };
    case "price":
      return { ...intent, product: { ...product, price: value.trim().slice(0, MAX_SHORT) } };
    case "customer":
      return {
        ...intent,
        exclude: {
          ...intent.exclude,
          companies: [...intent.exclude.companies, ...items].slice(0, 100),
        },
      };
    case "countries":
      return { ...intent, where: { scope: "countries", countries: items, cities: [] } };
    case "tools":
      return { ...intent, product: { ...product, works_with: items } };
  }
}
