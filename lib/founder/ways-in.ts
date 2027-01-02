/** How to reach somebody whose email nobody has. Only ways that were read from a page, and never
 * a promise that an address will turn up. */

import type { FounderCustomer } from "@/lib/api-client/client";

import { waysToReach, webLink } from "./customers";
import type { CompanyPerson } from "./facts";

export interface WayIn {
  label: string;
  href: string;
  /** Opens in Introlee, not on the web. */
  inside?: boolean;
}

export function wayIn(
  person: Pick<CompanyPerson, "links">,
  customer: FounderCustomer,
  /** Whether Hunter or Apollo is connected; null while that is not known. */
  finder: boolean | null,
): WayIn | null {
  const linkedin = person.links?.find((link) => link.kind === "linkedin" && webLink(link.url));
  if (linkedin) return { label: "Message on LinkedIn", href: linkedin.url };
  const [other] = waysToReach(customer).filter((way) => !way.href.startsWith("mailto:"));
  if (other) {
    return other.href.startsWith("tel:")
      ? { label: `Call ${other.text}`, href: other.href }
      : { label: other.text, href: other.href };
  }
  return finder === false
    ? { label: "Connect Apollo or Hunter", href: "/integrations", inside: true }
    : null;
}
