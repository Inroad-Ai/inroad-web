/** The rough place of a visitor's connection, read from headers the host adds. Never logged. */

import { z } from "zod";

export interface IpPlace {
  city: string | null;
  /** Two-letter country code, upper case. */
  country: string | null;
}

export const NO_IP_PLACE: IpPlace = { city: null, country: null };

const MAX_CITY = 100;

interface HeaderSource {
  get(name: string): string | null;
}

function cityFrom(raw: string | null): string | null {
  if (!raw) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw.replace(/\+/g, " "));
  } catch {
    // A malformed header is the same as none.
    return null;
  }
  const city = decoded
    .replace(/\p{Cc}/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return city && city.length <= MAX_CITY ? city : null;
}

function countryFrom(raw: string | null): string | null {
  const code = raw?.trim().toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null;
}

/** `x-vercel-ip-city` is URL-encoded; `x-vercel-ip-country` is a two-letter code. */
export function ipPlaceFromHeaders(headers: HeaderSource): IpPlace {
  return {
    city: cityFrom(headers.get("x-vercel-ip-city")),
    country: countryFrom(headers.get("x-vercel-ip-country")),
  };
}

const ipPlaceSchema = z.object({
  city: z.string().max(MAX_CITY).nullable().catch(null),
  country: z.string().nullable().catch(null),
});

/** The `/api/geo` body, checked. Anything unexpected reads as no place. */
export function parseIpPlace(body: unknown): IpPlace {
  const parsed = ipPlaceSchema.safeParse(body);
  if (!parsed.success) return NO_IP_PLACE;
  return {
    city: parsed.data.city?.trim() || null,
    country: countryFrom(parsed.data.country),
  };
}
