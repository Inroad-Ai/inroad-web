/** Whether the product a founder is adding is one they already have. */

import type { FirstProduct } from "./first-product";
import { isProfileHost, websiteFrom } from "./product";

export interface KnownProduct {
  name: string;
  website: string | null;
}

/** What makes two addresses the same website: the host, without www. On a site many people
 * share, such as github.com, the page says whose it is, so it counts too. */
export function siteKey(typed: string): string | null {
  const site = websiteFrom(typed);
  if (!site) return null;
  const { hostname, pathname } = new URL(site);
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return isProfileHost(host) ? `${host}${pathname.toLowerCase().replace(/\/+$/, "")}` : host;
}

const nameKey = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/** The first known product with the same website, or with the same name when the founder has
 * no website to give. Null when it is new. */
export function sameProduct<T extends KnownProduct>(
  answers: Pick<FirstProduct, "hasSite" | "website" | "name">,
  known: T[],
): T | null {
  if (answers.hasSite) {
    const site = siteKey(answers.website);
    return (site && known.find((item) => item.website && siteKey(item.website) === site)) || null;
  }
  const name = nameKey(answers.name);
  return (name && known.find((item) => nameKey(item.name) === name)) || null;
}
