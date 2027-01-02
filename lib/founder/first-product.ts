/** The founder's two answers at the end of onboarding, and the product they become. */

import {
  checkForm,
  MAX_CUSTOMER_TYPES,
  emptyCustomerType,
  formFrom,
  guessKind,
  intentFrom,
  intentOf,
  websiteFrom,
  websiteIn,
  type CustomerKind,
  type FounderIntent,
  type ProductForm,
  type ProductKind,
  type Scope,
  clip,
} from "./product";

export interface FirstProduct {
  hasSite: boolean;
  website: string;
  name: string;
  oneLiner: string;
  buyers: string[];
  /** What the founder picked for a buyer, by its name in lower case. Unpicked ones are guessed. */
  buyerKinds: Record<string, CustomerKind>;
  kind: ProductKind;
  scope: Scope;
  countries: string[];
  cities: string[];
  /** What a file the founder added says beyond the fields above. */
  file?: {
    filename: string;
    description: string;
    price: string;
    features: string[];
    worksWith: string[];
  };
}

/** The kind a buyer is searched as: the founder's pick, else a guess from its name. */
export const buyerKind = (answers: FirstProduct, buyer: string): CustomerKind =>
  answers.buyerKinds[buyer.trim().toLowerCase()] ?? guessKind(buyer);

const CATEGORY_MAX = 200;

const ARTICLE = /^(?:my|our|an?|the)\s+/i;
// "for Ledgerly", "for Ledgerly, an invoicing tool": one to three words that all start with a capital.
const NAMED = /\bfor (?:(?:my|our)\s+)?([A-Z][\w&'-]*(?: [A-Z][\w&'-]*){0,2})(?:,\s*(.+))?$/;
const DESCRIBED = /\bfor (?:my|our|an?) (.+)$/i;
const SOLD = /\b(?:sell|make|build|built|run)(?: (?:my|our|an?|the))? (?!to\b)(.+)$/i;

const sentence = (goal: string) => goal.trim().replace(/[.!]+$/, "");

/** "Find customers for Ledgerly, an invoicing tool" gives "Ledgerly". */
export function productNameFromGoal(goal: string): string {
  const name = sentence(goal).match(NAMED)?.[1] ?? "";
  // "for my CRM" is a kind of product written in capitals, not a name.
  return name === name.toUpperCase() ? "" : name;
}

/** "Find customers for my invoicing tool" gives "invoicing tool". */
export function productFromGoal(goal: string): string {
  const text = sentence(goal);
  if (productNameFromGoal(goal)) return (text.match(NAMED)?.[2] ?? "").replace(ARTICLE, "").trim();
  return (text.match(DESCRIBED) ?? text.match(SOLD))?.[1].trim() ?? "";
}

export function firstProduct(goal: string, company: string | null): FirstProduct {
  return {
    hasSite: true,
    website: websiteIn(goal) ?? "",
    name: company ?? productNameFromGoal(goal),
    oneLiner: productFromGoal(goal),
    buyers: [],
    buyerKinds: {},
    kind: "software",
    scope: "worldwide",
    countries: [],
    cities: [],
  };
}

const where = (answers: FirstProduct): FounderIntent["where"] => ({
  scope: answers.scope,
  countries: answers.scope === "worldwide" ? [] : answers.countries,
  cities: answers.scope === "cities" ? answers.cities : [],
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
    description: answers.file?.description || oneLiner,
    price: answers.file?.price ?? "",
    features: answers.file?.features ?? [],
    worksWith: answers.file?.worksWith ?? [],
    category: clip(oneLiner, CATEGORY_MAX),
    kind: answers.kind,
    customerTypes: buyers.map((buyer) => ({
      ...emptyCustomerType(),
      kind: buyerKind(answers, buyer),
      name: buyer,
      description: buyer,
      // The one line may run to 300 characters; a sign of need keeps to 200.
      signals: clip(oneLiner, CATEGORY_MAX),
    })),
    scope: answers.scope,
    countries: answers.scope === "worldwide" ? [] : answers.countries,
    cities: answers.scope === "cities" ? answers.cities : [],
  };
}

export type FirstProductErrors = Partial<
  Record<"website" | "name" | "oneLiner" | "buyers" | "countries" | "cities", string>
>;

export function checkAnswers(answers: FirstProduct): FirstProductErrors {
  const errors: FirstProductErrors = {};
  const form = checkForm(formFromAnswers(answers));
  if (answers.scope !== "worldwide" && form.countries) errors.countries = form.countries;
  if (answers.scope === "cities" && form.cities) errors.cities = form.cities;
  if (answers.hasSite) {
    if (!websiteFrom(answers.website)) {
      errors.website = "Add your product's website, like ledgerly.app.";
    }
    return errors;
  }
  if (form.cities) errors.cities = form.cities;
  if (form.name) errors.name = form.name;
  if (form.oneLiner) errors.oneLiner = form.oneLiner;
  if (!answers.buyers.some((buyer) => buyer.trim())) {
    errors.buyers = "Pick or type at least one kind of buyer.";
  } else if (Object.keys(form).some((key) => key.startsWith("type.") && key.endsWith(".name"))) {
    errors.buyers = "Keep each one under 200 characters.";
  }
  return errors;
}

/** What is wrong with who and where, when the website says the rest. Naming nobody is fine. */
export function checkWanted(answers: FirstProduct): FirstProductErrors {
  const form = checkForm(formFromAnswers(answers));
  const errors: FirstProductErrors = {};
  if ((answers.buyers[0] ?? "").trim().length > CATEGORY_MAX) {
    errors.buyers = "Keep it under 200 characters.";
  }
  if (answers.scope !== "worldwide" && form.countries) errors.countries = form.countries;
  if (form.cities) errors.cities = form.cities;
  return errors;
}

/** Who and where, saved before the website is read. The read fills only what is still empty. */
export function wantedIntent(answers: FirstProduct): FounderIntent {
  const buyers = formFromAnswers(answers).customerTypes.map((type) => ({
    ...type,
    signals: type.signals || type.name,
  }));
  const { customer_types } = intentFrom({ ...formFromAnswers(answers), customerTypes: buyers });
  return { ...intentOf({}), where: where(answers), customer_types };
}

/** The product with these buyers first and searched for in these places. Buyers it already had
 * follow, as many as fit. */
export function withWanted(intent: FounderIntent, answers: FirstProduct): FounderIntent {
  const form = formFrom(intent);
  const wanted = formFromAnswers(answers);
  const added = wanted.customerTypes.map((type) => ({
    ...type,
    signals: type.signals || type.name,
  }));
  // An empty row stands in for a product without buyers, so a blank name is left out too.
  const names = new Set(["", ...added.map((type) => type.name.toLowerCase())]);
  const kept = form.customerTypes.filter((type) => !names.has(type.name.trim().toLowerCase()));
  return intentFrom({
    ...form,
    customerTypes: [...added, ...kept].slice(0, MAX_CUSTOMER_TYPES),
    scope: wanted.scope,
    countries: wanted.countries,
    cities: wanted.cities,
  });
}

/** What onboarding saves on the new goal. With a website the rest comes from the site read,
 * which fills only what an added file did not. */
export function intentFromAnswers(answers: FirstProduct): FounderIntent {
  const fromFile = answers.file && answers.name.trim() && answers.oneLiner.trim();
  if (answers.hasSite && !fromFile) return { ...intentOf({}), where: where(answers) };
  return intentFrom(formFromAnswers(answers));
}
