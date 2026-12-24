/** The founder's two answers at the end of onboarding, and the product they become. */

import {
  checkForm,
  MAX_CUSTOMER_TYPES,
  emptyCustomerType,
  formFrom,
  intentFrom,
  intentOf,
  websiteFrom,
  type FounderIntent,
  type ProductForm,
  type ProductKind,
} from "./product";

export interface FirstProduct {
  hasSite: boolean;
  website: string;
  name: string;
  oneLiner: string;
  buyers: string[];
  kind: ProductKind;
  scope: "worldwide" | "countries";
  countries: string[];
}

const CATEGORY_MAX = 200;

/** "Find customers for my invoicing tool" gives "invoicing tool". */
export function productFromGoal(goal: string): string {
  const match = goal.trim().match(/\bfor (?:my|our) (.+?)[.!]?$/i);
  return match ? match[1].trim() : "";
}

export function firstProduct(goal: string, company: string | null): FirstProduct {
  return {
    hasSite: true,
    website: "",
    name: company ?? "",
    oneLiner: productFromGoal(goal),
    buyers: [],
    kind: "software",
    scope: "worldwide",
    countries: [],
  };
}

const where = (answers: FirstProduct): FounderIntent["where"] => ({
  scope: answers.scope,
  countries: answers.scope === "worldwide" ? [] : answers.countries,
  cities: [],
});

/** The short answers as a full form. The API needs a category and a sign of need,
 * which the short form does not ask for, so both come from what the founder wrote. */
export function formFromAnswers(answers: FirstProduct): ProductForm {
  const oneLiner = answers.oneLiner.trim();
  const buyers = answers.buyers
    .map((buyer) => buyer.trim())
    .filter(Boolean)
    .slice(0, MAX_CUSTOMER_TYPES);
  return {
    ...formFrom(intentOf({})),
    name: answers.name.trim(),
    oneLiner,
    description: oneLiner,
    category: oneLiner.slice(0, CATEGORY_MAX),
    kind: answers.kind,
    customerTypes: buyers.map((buyer) => ({
      ...emptyCustomerType(),
      name: buyer,
      description: buyer,
      signals: oneLiner,
    })),
    scope: answers.scope,
    countries: answers.scope === "worldwide" ? [] : answers.countries,
  };
}

export type FirstProductErrors = Partial<
  Record<"website" | "name" | "oneLiner" | "buyers" | "countries", string>
>;

export function checkAnswers(answers: FirstProduct): FirstProductErrors {
  const errors: FirstProductErrors = {};
  if (answers.scope === "countries" && answers.countries.length === 0) {
    errors.countries = "Pick at least one country.";
  }
  if (answers.hasSite) {
    if (!websiteFrom(answers.website)) {
      errors.website = "Add your product's website, like ledgerly.app.";
    }
    return errors;
  }
  const form = checkForm(formFromAnswers(answers));
  if (form.name) errors.name = form.name;
  if (form.oneLiner) errors.oneLiner = form.oneLiner;
  if (!answers.buyers.some((buyer) => buyer.trim())) {
    errors.buyers = "Pick or type at least one kind of buyer.";
  } else if (Object.keys(form).some((key) => key.startsWith("type."))) {
    errors.buyers = "Keep each one under 200 characters.";
  }
  return errors;
}

/** What onboarding saves on the new goal. With a website the rest comes from the site read. */
export function intentFromAnswers(answers: FirstProduct): FounderIntent {
  if (answers.hasSite) return { ...intentOf({}), where: where(answers) };
  return intentFrom(formFromAnswers(answers));
}
