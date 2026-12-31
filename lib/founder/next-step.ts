/** The one next step for a company, and the words for it. An email is only offered when there
 * is an address to send it to. */

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import { waysToReach, webLink } from "./customers";

export type NextStep =
  | { kind: "open"; label: string }
  | { kind: "write"; label: string }
  /** A person is known but not their address, and no email finder is connected. */
  | { kind: "connect"; label: string }
  | { kind: "page"; label: string; href: string }
  | { kind: "none"; label: string };

const firstName = (name: string) => name.trim().split(/\s+/)[0];

export function hasAddress(
  customer: Pick<FounderCustomer, "contact">,
  contact: Pick<FounderContact, "email"> | null,
): boolean {
  return Boolean(contact?.email?.trim() || customer.contact.email?.value?.trim());
}

export function nextStep(
  customer: FounderCustomer,
  contact: Pick<FounderContact, "email" | "status"> | null,
  /** Whether Hunter or Apollo is connected; null while that is not known. */
  finder: boolean | null,
): NextStep {
  if (contact && contact.status !== "none") return { kind: "open", label: "Open message" };
  const { person } = customer.contact;
  if (hasAddress(customer, contact)) {
    return {
      kind: "write",
      label: person ? `Write to ${firstName(person.name)}` : "Write to them",
    };
  }
  if (person && finder === false) return { kind: "connect", label: "Connect Hunter or Apollo" };
  // Not known yet: say only what is true, so the button does not change under the pointer.
  if (person && finder === null) return { kind: "none", label: "No email found yet" };
  const profile = (person?.links ?? []).find((link) => link.kind === "linkedin");
  if (profile) return { kind: "page", label: "Message on LinkedIn", href: profile.url };
  const page = webLink(customer.contact.link);
  if (page && customer.contact.route !== "none") {
    const form = customer.contact.route === "contact_form";
    return { kind: "page", label: form ? "Open contact page" : "Open their page", href: page };
  }
  const phone = waysToReach(customer).find((way) => way.href.startsWith("tel:"));
  if (phone) return { kind: "page", label: `Call ${phone.text}`, href: phone.href };
  const site = webLink(customer.url);
  if (!person && site) return { kind: "page", label: "Open their website", href: site };
  return { kind: "none", label: person ? "No email found yet" : "Nobody found yet" };
}
