/** Who the founder said they want, in the sentence that starts a pipeline. */

import {
  customerWhere,
  placeFromFact,
  type CustomerWhere,
  type Place,
} from "@/lib/onboarding/places";

import { guessKind } from "./product";

const MAX_BUYER = 120;
const SITE = String.raw`(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}(?:\/[^\s,]*)?`;
// "for a.app, b.app and also c.app" says what is sold, so it goes as one piece.
const SITES = new RegExp(
  String.raw`(?:\bfor\s+)?${SITE}(?:(?:\s*,\s*(?:and\s+)?|\s+(?:and|or|plus)\s+)(?:also\s+)?${SITE})*`,
  "gi",
);
const SELLS_TO = /\b(?:sell|selling|sells)\b.*?\bto\s+(.+)$/i;
const LOOKS_FOR = /\b(?:find|finding|get|reach|target|looking for|contact)\s+(?:me\s+)?(.+)$/i;
const ARTICLE = /^(?:more|new|some|the|all|any|local paying|paying)\s+(?=\S)/i;
// "customers" names nobody; "customers who are dentists" does.
const ANYBODY =
  /^(?:my\s+)?(?:first\s+)?(?:customers?|clients?|buyers?|leads?|users?|people|sales|companies|businesses)\b/i;
const WHO_ARE = /^(?:\s+(?:who|that)\s+are|\s+(?:like|such as))\s+(.+)$/i;
const THEN_NAMED = /^\s*[,:]\s*(?!\s|(?:a|an|the|we|i|it|our|my|they|and|which|please)\b)(.+)$/i;
const TELLS_MORE = /^\s+(?:that|who|which|with)\s+\S/i;
const NOT_A_BUYER =
  /^(?:a|an)\s+(?:way|job|role|co-?founder)|^(?:investors?|competitors?|funding|out|help)\b/i;
const FOR_PRODUCT = /\s+(?:for|with|using|on)(?:\s+(?:my|our|the|a|an)\s+.+|\s+[A-Z][\w&'-]*)?$/;

const A_NAME = /^\p{Lu}[\p{L}'-]*(?: \p{Lu}[\p{L}'-]*){0,2}$/u;

export interface WantedBuyer {
  /** Empty when the sentence does not say. */
  buyer: string;
  /** Null when no city or country we know is named. */
  where: CustomerWhere | null;
}

function whoOf(text: string): string {
  const said = (text.match(SELLS_TO) ?? text.match(LOOKS_FOR))?.[1]?.trim() ?? "";
  const who = said.replace(ARTICLE, "").replace(FOR_PRODUCT, "").trim();
  if (NOT_A_BUYER.test(who)) return "";
  const anybody = who.match(ANYBODY)?.[0];
  if (anybody === undefined) return who;
  const rest = who.slice(anybody.length);
  const named = (rest.match(WHO_ARE) ?? rest.match(THEN_NAMED))?.[1];
  if (named) return named.trim();
  return TELLS_MORE.test(rest) ? who : "";
}

interface Named {
  place: Place | null;
  /** The sentence without the place. */
  rest: string;
}

/** The place after an "in". One we do not know counts only for buyers found city by city, so
 * "clinics in Leeds" is a city and "companies in Healthcare" is not. */
function placeIn(text: string): Named {
  const said = [
    ...text.matchAll(/\bin\s+([\p{L}][\p{L}' .-]*?)(?=$|,|\s+(?:for|with|that|who)\b)/giu),
  ].map((match) => ({
    name: match[1],
    place: placeFromFact(match[1]),
    rest: text.replace(match[0], " ").replace(/\s+/g, " ").trim(),
  }));
  const known = said.find((each) => each.place);
  if (known) return known;
  const city = said.find(
    ({ name, rest }) => A_NAME.test(name) && guessKind(whoOf(rest)) === "place",
  );
  return city
    ? { place: { kind: "city", name: city.name, country: null }, rest: city.rest }
    : { place: null, rest: text };
}

/** "Find dental clinics in Leeds for ledgerly.app" gives "dental clinics" in Leeds. A guess the
 * founder sees and can change before anything is searched. */
export function buyerFromGoal(goal: string): WantedBuyer {
  const text = goal
    .replace(SITES, " ")
    .replace(/\s+/g, " ")
    .replace(/[\s.!?,;:]+$/, "")
    .trim();
  const { place, rest } = placeIn(text);
  const who = whoOf(rest);
  return {
    buyer: who.length >= 3 && who.length <= MAX_BUYER ? who : "",
    where: place ? customerWhere([place]) : null,
  };
}
