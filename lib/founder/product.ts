/** The product a founder saves on the goal, and the form that edits it. */

export type ProductKind = "software" | "physical" | "service";
export type CustomerKind = "company" | "place" | "community" | "person";
export type Scope = "worldwide" | "countries" | "cities";
export type ExcludeKind = "giants" | "chains" | "agencies" | "competitors" | "government";

/** Mirrors FounderIntent in inroad-api, which the schema shows only as an object. */
export interface FounderIntent {
  product: {
    name: string;
    website: string | null;
    one_liner: string;
    description: string;
    category: string;
    features: string[];
    works_with: string[];
    price: string | null;
    kind: ProductKind;
  } | null;
  customer_types: {
    id: string;
    kind: CustomerKind;
    name: string;
    description: string;
    signals: string[];
    buyer_titles: string[];
  }[];
  where: { scope: Scope; countries: string[]; cities: string[] } | null;
  exclude: { companies: string[]; kinds: ExcludeKind[] };
}

export interface CustomerTypeForm {
  /** Tells rows apart on screen. Never sent. */
  key: string;
  /** Empty until the type is first saved. Results point to it, so a rename keeps it. */
  id: string;
  kind: CustomerKind;
  name: string;
  description: string;
  /** One per line. */
  signals: string;
  buyerTitles: string[];
}

export interface ProductForm {
  name: string;
  website: string;
  oneLiner: string;
  description: string;
  category: string;
  kind: ProductKind;
  price: string;
  features: string[];
  worksWith: string[];
  customerTypes: CustomerTypeForm[];
  scope: Scope;
  countries: string[];
  cities: string[];
  excludeCompanies: string[];
  excludeKinds: ExcludeKind[];
}

export const MAX_CUSTOMER_TYPES = 6;

/** The kinds a founder picks from. "person" stays only on types saved with it. */
export const CUSTOMER_KINDS: { id: CustomerKind; label: string }[] = [
  { id: "company", label: "Companies" },
  { id: "place", label: "Local places" },
  { id: "community", label: "Groups and communities" },
];

// Words that name a shop front or a local service, found on a map by city.
const PLACE_WORDS = (
  "clinic restaurant salon shop store school gym hotel pharmacy dentist dental cafe bakery " +
  "bar pub spa barber hospital nursery daycare kindergarten hostel motel florist optician " +
  "chiropractor physiotherapist vet veterinary garage medical health surgery doctor diner laundromat"
).split(" ");
const COMMUNITY_WORDS = "meetup group community forum club subreddit society".split(" ");
const ONLINE_WORDS = ["online", "ecommerce", "virtual", "digital"];

const isWord = (word: string, base: string) =>
  word === base ||
  word === `${base}s` ||
  word === `${base}es` ||
  (base.endsWith("y") && word === `${base.slice(0, -1)}ies`);

// What follows these words only narrows the name ("Dental clinics in Leeds").
const QUALIFIER = /\s(?:in|near|around|across|for|with|that|who|of)\s.*$/;
// "Owners of clinics" and "Clinic owners" are found where the clinics are.
const RUNS_IT = "owner manager operator practice centre center business".split(" ");
const RUNS_IT_OF = /^\s*(?:owners?|managers?|operators?)\s+of\s+/;
// After a plural place word, these make it a company that serves places.
const COMPANY_WORDS = (
  "software company agency reseller supplier platform startup firm vendor distributor " +
  "consultant manufacturer maker app tool system brand group network"
).split(" ");
// "Private clinics Lahore": the city can be up to this many words.
const CITY_WORDS = 2;

const isOneOf = (word: string, bases: string[]) => bases.some((base) => isWord(word, base));

function namesAPlace(all: string[]): boolean {
  const words = all.length > 1 && isOneOf(all[all.length - 1], RUNS_IT) ? all.slice(0, -1) : all;
  if (isOneOf(words[words.length - 1], PLACE_WORDS)) return true;
  const isPlural = (word: string) => !PLACE_WORDS.includes(word) && isOneOf(word, PLACE_WORDS);
  return (
    words.slice(-CITY_WORDS - 1, -1).some(isPlural) &&
    !words.slice(-CITY_WORDS).some((word) => isOneOf(word, COMPANY_WORDS))
  );
}

/** A first guess at what kind of customer a name is; the founder can change it. The main
 * word, the last one before any "in ..." or "for ...", decides: "Dental clinics" is a place,
 * "Dental software resellers" and "Clinic software companies" are companies. inroad-api guesses
 * the same way (services/product_fill.py); change both together. */
export function guessKind(name: string): CustomerKind {
  const words = name
    .toLowerCase()
    .replace(RUNS_IT_OF, "")
    .replace(QUALIFIER, "")
    .split(/[^\p{L}]+/u)
    .filter(Boolean);
  const main = words[words.length - 1];
  if (!main) return "company";
  // "Online stores" sell on the web, so they are found as companies.
  if (words.some((word) => ONLINE_WORDS.includes(word))) return "company";
  if (isOneOf(main, COMMUNITY_WORDS)) return "community";
  return namesAPlace(words) ? "place" : "company";
}

/** Places are found on a map, city by city, so a place type needs a city to look in. */
export const needsCity = (form: Pick<ProductForm, "customerTypes">): boolean =>
  form.customerTypes.some((type) => type.kind === "place");

const MAX_SIGNALS = 10;
const SHORT = 200;

/** The start of `text`, at most `max` characters, cut at a word when there is one. */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > 0 ? cut.slice(0, space) : cut).trim();
}
const LONG = 4000;

let typeCount = 0;

export function emptyCustomerType(): CustomerTypeForm {
  typeCount += 1;
  return {
    key: `new-${typeCount}`,
    id: "",
    kind: "company",
    name: "",
    description: "",
    signals: "",
    buyerTitles: [],
  };
}

export function formFrom(intent: FounderIntent): ProductForm {
  const { product, where, exclude } = intent;
  return {
    name: product?.name ?? "",
    website: product?.website ?? "",
    oneLiner: product?.one_liner ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    kind: product?.kind ?? "software",
    price: product?.price ?? "",
    features: product?.features ?? [],
    worksWith: product?.works_with ?? [],
    customerTypes: intent.customer_types.length
      ? intent.customer_types.map((type) => ({
          key: type.id,
          id: type.id,
          kind: type.kind,
          name: type.name,
          description: type.description,
          signals: type.signals.join("\n"),
          buyerTitles: type.buyer_titles,
        }))
      : [emptyCustomerType()],
    scope: where?.scope ?? "worldwide",
    countries: where?.countries ?? [],
    cities: where?.cities ?? [],
    excludeCompanies: exclude.companies,
    excludeKinds: exclude.kinds,
  };
}

/** Accepts "yourproduct.com" as people type it. Null when it is not a web address. */
export function websiteFrom(typed: string): string | null {
  const text = typed.trim();
  if (/\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    const isWeb = url.protocol === "https:" || url.protocol === "http:";
    return isWeb && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

// Endings that a word like "Node.js" or "e.g." never has, so only real addresses match.
const SITE_ENDINGS = new Set(
  "com io ai co app dev net org so xyz tech me us uk pk in de fr ca au eu cloud tools sh gg".split(
    " ",
  ),
);

// Sites where people link a profile or code, never the product itself.
const PROFILE_HOSTS = [
  "linkedin.com",
  "lnkd.in",
  "github.com",
  "github.io",
  "gitlab.com",
  "bitbucket.org",
  "twitter.com",
  "x.com",
  "facebook.com",
  "fb.com",
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "medium.com",
  "substack.com",
  "tiktok.com",
  "threads.net",
  "producthunt.com",
  "crunchbase.com",
  "wellfound.com",
  "angel.co",
  "calendly.com",
];

export const isProfileHost = (host: string) =>
  PROFILE_HOSTS.some((profile) => host === profile || host.endsWith(`.${profile}`));

/** The website in one word of text, or null when the word is not clearly one. */
function siteInWord(word: string): string | null {
  const bare = word.replace(/^[("'<]+|[)"'>,.;:!?]+$/g, "");
  if (!bare.includes(".") || bare.includes("@")) return null;
  const explicit = /^(https?:\/\/|www\.)/i.test(bare);
  const typedHost = bare.replace(/^https?:\/\//i, "").split(/[/?#:]/)[0];
  // Every part needs a name, so ".NET" or "a..b" is not an address.
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(typedHost)) return null;
  // "startups.So far": a capital after the dot is a new sentence missing its space.
  if (!explicit && /\.[A-Z][a-z]/.test(typedHost)) return null;
  const site = websiteFrom(bare);
  if (!site) return null;
  const host = new URL(site).hostname.replace(/^www\./, "");
  if (isProfileHost(host)) return null;
  const ending = host.split(".").pop() ?? "";
  return explicit || SITE_ENDINGS.has(ending) ? site : null;
}

/** Every website in free text, in the order written, each host once. */
export function websitesIn(text: string): string[] {
  const found = new Map<string, string>();
  // A comma without a space after it still separates two addresses.
  for (const word of text.split(/[\s,;]+/)) {
    const site = siteInWord(word);
    if (!site) continue;
    const host = new URL(site).hostname.replace(/^www\./, "");
    if (!found.has(host)) found.set(host, site);
  }
  return [...found.values()];
}

/**
 * The website inside free text, as in "I run olostep.com". Null when there is none, or when
 * there are two or more, since then it is a guess which one is theirs.
 */
export function websiteIn(text: string): string | null {
  const sites = websitesIn(text);
  return sites.length === 1 ? sites[0] : null;
}

/** The one of these products whose website the text names, or null. */
export function productNamedIn<T extends { intent: FounderIntent }>(
  text: string,
  products: T[],
): T | null {
  const hostOf = (site: string) => new URL(site).hostname.replace(/^www\./, "");
  const named = new Set(websitesIn(text).map(hostOf));
  const found = products.find(({ intent }) => {
    const site = websiteFrom(intent.product?.website ?? "");
    return site !== null && named.has(hostOf(site));
  });
  return found ?? null;
}

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** One entry per comma or line, without repeats. */
export function splitList(values: string[]): string[] {
  const parts = values.flatMap((value) => value.split(/[,\n]/)).map((part) => part.trim());
  return [...new Set(parts.filter(Boolean))];
}

/** An id the API accepts: lowercase letters, digits and dashes, at most 40. */
function typeId(name: string, taken: Set<string>): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36)
      .replace(/-+$/, "") || "customers";
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

export type FormErrors = Record<string, string>;

/** What to fix before saving, by field. Customer type fields are `type.<key>.<field>`. */
export function checkForm(form: ProductForm): FormErrors {
  const errors: FormErrors = {};
  const need = (field: string, value: string, max: number, message: string) => {
    if (!value.trim()) errors[field] = message;
    else if (value.trim().length > max) errors[field] = `Keep this under ${max} characters.`;
  };
  const eachShort = (field: string, values: string[], most: number) => {
    if (values.length > most) errors[field] = `Add at most ${most}.`;
    else if (values.some((value) => value.length > SHORT)) {
      errors[field] = `Keep each one under ${SHORT} characters.`;
    }
  };

  need("name", form.name, 120, "Add the product's name.");
  need("oneLiner", form.oneLiner, 300, "Say what it does in one sentence.");
  need("description", form.description, LONG, "Describe the product in a few sentences.");
  need("category", form.category, SHORT, "Say what kind of product it is.");
  if (form.website.trim() && !websiteFrom(form.website)) {
    errors.website = "This does not look like a web address.";
  }
  if (form.price.trim().length > SHORT) errors.price = `Keep this under ${SHORT} characters.`;
  eachShort("features", form.features, 30);
  eachShort("worksWith", form.worksWith, 30);

  if (form.customerTypes.length === 0) errors.customerTypes = "Add at least one kind of customer.";
  for (const type of form.customerTypes) {
    const at = (field: string) => `type.${type.key}.${field}`;
    need(at("name"), type.name, SHORT, "Name this kind of customer.");
    need(at("description"), type.description, LONG, "Say who they are.");
    const signals = lines(type.signals);
    if (signals.length === 0) errors[at("signals")] = "Add at least one sign that they need it.";
    else eachShort(at("signals"), signals, MAX_SIGNALS);
    eachShort(at("buyerTitles"), type.buyerTitles, 10);
  }

  if (form.scope !== "worldwide" && form.countries.length === 0) {
    errors.countries =
      form.scope === "cities" ? "Pick the country of those cities." : "Pick at least one country.";
  } else if (form.countries.length > 30) errors.countries = "Pick at most 30 countries.";
  if (form.scope === "cities") {
    if (form.cities.length === 0) errors.cities = "Add at least one city.";
    else eachShort("cities", form.cities, 20);
  } else if (needsCity(form)) {
    errors.cities = "Local places are found city by city. Pick Some cities and add one.";
  }
  eachShort("excludeCompanies", form.excludeCompanies, 100);
  return errors;
}

const FIELD_WORDS: Record<string, string> = {
  name: "the product's name",
  oneLiner: "what it does",
  description: "a description",
  category: "the kind of product",
  website: "a working website address",
  price: "a shorter price",
  features: "shorter features",
  worksWith: "what it works with",
  customerTypes: "who could buy it",
  countries: "where your customers are",
  cities: "which cities",
  excludeCompanies: "who to leave out",
};

/** The rows with a problem, in plain words. */
export function missingWords(errors: FormErrors): string[] {
  const words = Object.keys(errors).map(
    (field) => FIELD_WORDS[field] ?? (field.startsWith("type.") ? "a kind of customer" : field),
  );
  return [...new Set(words)];
}

/** Fills the parts the API needs but a founder is not asked for, from the one sentence. */
export function withDefaults(form: ProductForm): ProductForm {
  const oneLiner = form.oneLiner.trim();
  return {
    ...form,
    description: form.description.trim() || oneLiner,
    category: form.category.trim() || clip(oneLiner, SHORT),
    customerTypes: form.customerTypes.map((type) => {
      const description = type.description.trim() || oneLiner;
      // The sentence may run to 300 characters; a sign of need keeps to SHORT.
      return { ...type, description, signals: type.signals.trim() || clip(description, SHORT) };
    }),
  };
}

/** What stops a founder from continuing. Only the name, the sentence, a kind of customer
 * and the places can be empty; the rest is filled by withDefaults or checked for length. */
export function checkRequired(form: ProductForm): FormErrors {
  const errors = checkForm(withDefaults(form));
  const unwritten = new Set<string>();
  if (!form.description.trim()) unwritten.add("description");
  if (!form.category.trim()) unwritten.add("category");
  for (const type of form.customerTypes) {
    if (!type.description.trim()) unwritten.add(`type.${type.key}.description`);
    if (!type.signals.trim()) unwritten.add(`type.${type.key}.signals`);
  }
  // With no sentence there is nothing to fill from; that one row carries the error.
  return Object.fromEntries(Object.entries(errors).filter(([field]) => !unwritten.has(field)));
}

/** Call only with a form that checkForm found nothing wrong with. */
export function intentFrom(form: ProductForm): FounderIntent {
  const taken = new Set(form.customerTypes.map((type) => type.id).filter(Boolean));
  return {
    product: {
      name: form.name.trim(),
      website: form.website.trim() ? websiteFrom(form.website) : null,
      one_liner: form.oneLiner.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      features: form.features,
      works_with: form.worksWith,
      price: form.price.trim() || null,
      kind: form.kind,
    },
    customer_types: form.customerTypes.map((type) => {
      const id = type.id || typeId(type.name, taken);
      taken.add(id);
      return {
        id,
        kind: type.kind,
        name: type.name.trim(),
        description: type.description.trim(),
        signals: lines(type.signals),
        buyer_titles: type.buyerTitles,
      };
    }),
    where: {
      scope: form.scope,
      countries: form.scope === "worldwide" ? [] : form.countries,
      cities: form.scope === "cities" ? form.cities : [],
    },
    exclude: { companies: form.excludeCompanies, kinds: form.excludeKinds },
  };
}

/** A goal saved before any product has no parts yet. */
export function intentOf(saved: Record<string, unknown>): FounderIntent {
  const intent = saved as Partial<FounderIntent>;
  return {
    product: intent.product ?? null,
    customer_types: intent.customer_types ?? [],
    where: intent.where ?? null,
    exclude: {
      companies: intent.exclude?.companies ?? [],
      kinds: intent.exclude?.kinds ?? [],
    },
  };
}

export const isComplete = (intent: FounderIntent): boolean =>
  Boolean(intent.product && intent.customer_types.length > 0 && intent.where);

/** A website the way people say it: no https, no www, no last slash. */
export const siteName = (site: string) =>
  site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
