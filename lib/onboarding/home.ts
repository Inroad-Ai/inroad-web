/** Where the person lives: what they or a source said first, then a guess from their
 * connection, then from their browser's time zone. */

import type { PrefillRow } from "@/lib/api-client/pending-paths";

import type { IpPlace } from "./geo";
import { countryNameOf, isCountryCode, placeFromText, type Place, type PlaceOffer } from "./places";
import { filledFrom } from "./summary";

export interface Visitor {
  ip: IpPlace;
  /** The country of the browser's time zone. */
  timeZoneCountry: string | null;
}

export const FROM_WRITTEN = "what you wrote";
export const FROM_CONNECTION = "your connection";
export const FROM_TIME_ZONE = "your time zone";

const RESUME_SOURCE = "Your resume";

export interface HomeGuess {
  value: string;
  /** "your GitHub profile", for "Filled from ...". Null when the person typed it. */
  from: string | null;
}

type LocationRow = Pick<PrefillRow, "key" | "value" | "source" | "source_name">;

/** Typed by the person first, then a resume, then a public profile. */
const rowRank = (row: LocationRow) =>
  row.source === "told" ? 0 : row.source_name === RESUME_SOURCE ? 1 : 2;

const knownCountry = (code: string | null): string | null =>
  code && isCountryCode(code) ? code : null;

function ipHome(ip: IpPlace): string | null {
  const city = ip.city?.trim() || null;
  const country = knownCountry(ip.country);
  if (city && country) return `${city}, ${countryNameOf(country)}`;
  return city ?? (country ? countryNameOf(country) : null);
}

/** Order: the location row (typed, resume, public profile), what they wrote, the
 * connection, the time zone's country. */
export function homeGuess(input: {
  rows: readonly LocationRow[];
  written?: string | null;
  visitor?: Visitor | null;
}): HomeGuess | null {
  const row = input.rows
    .filter((r) => r.key === "location" && r.value?.trim())
    .sort((left, right) => rowRank(left) - rowRank(right))[0];
  if (row?.value) return { value: row.value, from: filledFrom(row) };
  const written = input.written?.trim();
  if (written) return { value: written, from: FROM_WRITTEN };
  if (!input.visitor) return null;
  const fromIp = ipHome(input.visitor.ip);
  if (fromIp) return { value: fromIp, from: FROM_CONNECTION };
  const zone = knownCountry(input.visitor.timeZoneCountry);
  return zone ? { value: countryNameOf(zone), from: FROM_TIME_ZONE } : null;
}

/** True when the guess came from the connection or the time zone, not from the person. */
export const isVisitorGuess = (guess: HomeGuess | null): boolean =>
  guess?.from === FROM_CONNECTION || guess?.from === FROM_TIME_ZONE;

function ipPlace(ip: IpPlace): Place | null {
  const country = knownCountry(ip.country);
  const city = ip.city?.trim();
  if (city) {
    const known = placeFromText(city);
    if (known && known.kind !== "city") return known;
    if (known?.kind === "city" && known.country && (!country || known.country === country)) {
      return known;
    }
    return { kind: "city", name: known?.name ?? city, country };
  }
  return country ? { kind: "country", name: countryNameOf(country), code: country } : null;
}

/** One-tap offers from the connection, or else the time zone. Never picked for the person. */
export function visitorOffers(visitor: Visitor | null | undefined): PlaceOffer[] {
  if (!visitor) return [];
  const fromIp = ipPlace(visitor.ip);
  if (fromIp) return [{ place: fromIp, source: `from ${FROM_CONNECTION}` }];
  const zone = knownCountry(visitor.timeZoneCountry);
  return zone
    ? [
        {
          place: { kind: "country", name: countryNameOf(zone), code: zone },
          source: `from ${FROM_TIME_ZONE}`,
        },
      ]
    : [];
}

/** The step 1 offers when there are any; otherwise the visitor's, in the same order of
 * preference as `homeGuess`. */
export function withVisitorOffers(
  offers: readonly PlaceOffer[],
  visitor: Visitor | null | undefined,
): PlaceOffer[] {
  return offers.length ? [...offers] : visitorOffers(visitor);
}
