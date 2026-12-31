/** Places for the "where" questions: countries, a short list of cities, and groups. */

import { countryTuples } from "country-region-data";

export type Place =
  | { kind: "country"; name: string; code: string }
  /** `country` is an ISO code, or null for a city typed in that is not on the list. */
  | { kind: "city"; name: string; country: string | null }
  | { kind: "region"; name: string; codes: string[] };

export const MAX_MEET_PLACES = 5;
export const MAX_COUNTRIES = 30;
export const MAX_CITIES = 20;

const COUNTRIES: Place[] = countryTuples.map(([name, code]) => ({
  kind: "country",
  name,
  code,
}));

const COUNTRY_NAMES = new Map<string, string>(countryTuples.map(([name, code]) => [code, name]));

export const countryNameOf = (code: string): string => COUNTRY_NAMES.get(code) ?? code;

export const isCountryCode = (code: string): boolean => COUNTRY_NAMES.has(code);

/** Every country, by name, for asking which country a typed city is in. */
export const COUNTRY_CHOICES: { code: string; name: string }[] = countryTuples
  .map(([name, code]) => ({ code, name }))
  .sort((left, right) => left.name.localeCompare(right.name));

/** Short names people type for a few countries. */
const ALIASES: Record<string, string> = {
  uae: "AE",
  uk: "GB",
  "great britain": "GB",
  england: "GB",
  usa: "US",
  us: "US",
  america: "US",
  ksa: "SA",
};

const CITIES: [string, string][] = [
  ["Karachi", "PK"],
  ["Lahore", "PK"],
  ["Islamabad", "PK"],
  ["Rawalpindi", "PK"],
  ["Faisalabad", "PK"],
  ["Dubai", "AE"],
  ["Abu Dhabi", "AE"],
  ["Sharjah", "AE"],
  ["Riyadh", "SA"],
  ["Jeddah", "SA"],
  ["Dammam", "SA"],
  ["Doha", "QA"],
  ["Muscat", "OM"],
  ["Kuwait City", "KW"],
  ["Manama", "BH"],
  ["Cairo", "EG"],
  ["Amman", "JO"],
  ["Istanbul", "TR"],
  ["London", "GB"],
  ["Manchester", "GB"],
  ["Birmingham", "GB"],
  ["Edinburgh", "GB"],
  ["Dublin", "IE"],
  ["Berlin", "DE"],
  ["Munich", "DE"],
  ["Hamburg", "DE"],
  ["Paris", "FR"],
  ["Amsterdam", "NL"],
  ["Madrid", "ES"],
  ["Barcelona", "ES"],
  ["Lisbon", "PT"],
  ["Stockholm", "SE"],
  ["Zurich", "CH"],
  ["Warsaw", "PL"],
  ["New York", "US"],
  ["San Francisco", "US"],
  ["Los Angeles", "US"],
  ["Seattle", "US"],
  ["Austin", "US"],
  ["Boston", "US"],
  ["Chicago", "US"],
  ["Toronto", "CA"],
  ["Vancouver", "CA"],
  ["Montreal", "CA"],
  ["Mumbai", "IN"],
  ["Bangalore", "IN"],
  ["Delhi", "IN"],
  ["Hyderabad", "IN"],
  ["Dhaka", "BD"],
  ["Colombo", "LK"],
  ["Kuala Lumpur", "MY"],
  ["Jakarta", "ID"],
  ["Sydney", "AU"],
  ["Melbourne", "AU"],
  ["Lagos", "NG"],
  ["Nairobi", "KE"],
  ["Cape Town", "ZA"],
  ["Johannesburg", "ZA"],
  ["Tokyo", "JP"],
  ["Seoul", "KR"],
];

const CITY_PLACES: Place[] = CITIES.map(([name, country]) => ({ kind: "city", name, country }));

const GROUPS: Place[] = [
  { kind: "region", name: "Gulf countries", codes: ["AE", "SA", "QA", "OM", "KW", "BH"] },
];

const ALL: Place[] = [...GROUPS, ...CITY_PLACES, ...COUNTRIES];

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const placeKey = (place: Place): string => `${place.kind}:${fold(place.name)}`;

/** What the chip says beside the name. */
export const placeKind = (place: Place): string => place.kind;

/** Up to `limit` places matching what was typed: names that start with it first. */
export function searchPlaces(query: string, limit = 6): Place[] {
  const typed = fold(query);
  if (!typed) return [];
  const alias = ALIASES[typed];
  const starts: Place[] = [];
  const contains: Place[] = [];
  for (const place of ALL) {
    const name = fold(place.name);
    if (alias && place.kind === "country" && place.code === alias) starts.unshift(place);
    else if (name.startsWith(typed)) starts.push(place);
    else if (name.includes(typed)) contains.push(place);
  }
  return [...starts, ...contains].slice(0, limit);
}

/** The place a typed text names exactly, or a city of that name with no known country. */
export function placeFromText(text: string): Place | null {
  const name = text.trim().replace(/\s+/g, " ");
  if (!name) return null;
  const typed = fold(name);
  const alias = ALIASES[typed];
  if (alias) return COUNTRIES.find((p) => p.kind === "country" && p.code === alias) ?? null;
  return ALL.find((place) => fold(place.name) === typed) ?? { kind: "city", name, country: null };
}

/** A place to offer from a fact such as "Karachi" or "Lahore, Pakistan". */
export function placeFromFact(value: string): Place | null {
  const first = value.split(",")[0]?.trim() ?? "";
  const known = placeFromText(first);
  if (known && !(known.kind === "city" && known.country === null)) return known;
  return null;
}

export interface PlaceOffer {
  place: Place;
  /** Where it came from, as in "from GitHub". */
  source: string;
}

interface FactRow {
  key: string;
  value: string | null;
  source: string;
  source_name?: string | null;
}

/** Places to offer under a place box: the location found or told in step 1. Never picked
 * for the person. */
export function placeOffers<R extends FactRow>(
  rows: readonly R[],
  label: (row: R) => string,
): PlaceOffer[] {
  const row = rows.find((r) => r.key === "location" && r.value?.trim());
  const place = row?.value ? placeFromFact(row.value) : null;
  if (!row || !place) return [];
  const source = row.source === "told" ? "from what you told us" : `from ${label(row)}`;
  return [{ place, source }];
}

export type AddResult = { places: Place[] } | { error: string } | { needsCountry: true };

/** Meet people: any place, a group stays one entry, at most five. */
export function addMeetPlace(current: Place[], place: Place): AddResult {
  if (current.some((p) => placeKey(p) === placeKey(place))) return { places: current };
  if (current.length >= MAX_MEET_PLACES) return { error: "Pick at most 5 places." };
  return { places: [...current, place] };
}

const codesOf = (place: Place): string[] =>
  place.kind === "country" ? [place.code] : place.kind === "region" ? place.codes : [];

/** The server takes either whole countries or cities in them, never both. */
export const MIXED_FROM_COUNTRY =
  "Cities narrow the search to those cities. Remove them to search whole countries.";
export const MIXED_FROM_CITY =
  "Cities narrow the search to those cities. Remove the whole countries to add a city.";

/** Find customers: cities need a country, and whole countries do not mix with cities. */
export function addCustomerPlace(current: Place[], place: Place): AddResult {
  if (current.some((p) => placeKey(p) === placeKey(place))) return { places: current };
  if (place.kind === "city" && !place.country) return { needsCountry: true };
  const next = [...current, place];
  const cityCountries = new Set(
    next.flatMap((p) => (p.kind === "city" && p.country ? [p.country] : [])),
  );
  if (cityCountries.size > 0) {
    const bare = next.some(
      (p) => p.kind !== "city" && codesOf(p).some((code) => !cityCountries.has(code)),
    );
    if (bare) return { error: place.kind === "city" ? MIXED_FROM_CITY : MIXED_FROM_COUNTRY };
  }
  const where = customerWhere(next);
  if (where.countries.length > MAX_COUNTRIES) return { error: "Pick at most 30 countries." };
  if (where.cities.length > MAX_CITIES) return { error: "Add at most 20 cities." };
  return { places: next };
}

export interface CustomerWhere {
  scope: "worldwide" | "countries" | "cities";
  countries: string[];
  cities: string[];
}

/** The chips as the founder product's `where`. Groups expand into their countries. */
export function customerWhere(places: Place[]): CustomerWhere {
  const cities = places.filter((p) => p.kind === "city");
  if (cities.length > 0) {
    const countries = [
      ...new Set(cities.flatMap((p) => (p.kind === "city" && p.country ? [p.country] : []))),
    ];
    return { scope: "cities", countries, cities: cities.map((p) => p.name) };
  }
  const countries = [...new Set(places.flatMap(codesOf))];
  return countries.length
    ? { scope: "countries", countries, cities: [] }
    : { scope: "worldwide", countries: [], cities: [] };
}

/** Chips for a saved `where`, so a founder coming back sees what they picked. */
export function placesFromWhere(where: CustomerWhere): Place[] {
  if (where.scope === "worldwide") return [];
  if (where.scope === "countries") {
    return where.countries.map((code) => ({ kind: "country", name: countryNameOf(code), code }));
  }
  const only = where.countries.length === 1 ? where.countries[0] : null;
  return where.cities.map((name) => {
    const known = CITY_PLACES.find((p) => fold(p.name) === fold(name));
    return known ?? { kind: "city", name, country: only };
  });
}
