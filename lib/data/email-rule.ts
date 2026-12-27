/** Meet people only: no usable email means no message. Which words and which
 * button the person gets, worked out from the facts alone. */

import type { MeetPerson } from "@/lib/api-client/meet-people";

export const PROVIDER_NAMES: Record<string, string> = {
  apollo: "Apollo",
  hunter: "Hunter",
  prospeo: "Prospeo",
};

export const PROVIDER_SITES: Record<string, string> = {
  apollo: "https://app.apollo.io",
  hunter: "https://hunter.io",
  prospeo: "https://app.prospeo.io",
};

/** What the last lookup for a person came to, in this browser. */
export type Lookup = { result: "nothing" } | { result: "no_credit"; provider: string };

export type EmailRule =
  | { kind: "has_email"; address: string }
  | { kind: "loading" }
  | { kind: "nothing_connected"; text: string }
  | { kind: "not_looked"; text: string }
  | { kind: "nothing_found"; text: string }
  | { kind: "no_credit"; text: string; provider: string };

export const usableEmail = (person: Pick<MeetPerson, "email" | "email_status">): string | null =>
  person.email && person.email_status !== "bounced" ? person.email : null;

const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/** The connected finders, by name, in the order the API asks them. */
export const connectedFinders = (connections: { provider: string; status: string }[]): string[] =>
  Object.keys(PROVIDER_NAMES).filter((id) =>
    connections.some((row) => row.provider === id && row.status === "connected"),
  );

const named = (ids: string[], joiner: "or" | "and"): string => {
  const names = ids.map((id) => PROVIDER_NAMES[id] ?? id);
  const last = names.pop() ?? "";
  return names.length ? `${names.join(", ")} ${joiner} ${last}` : last;
};

export function emailRule(
  person: Pick<MeetPerson, "name" | "email" | "email_status">,
  finders: string[] | null,
  lookup: Lookup | undefined,
): EmailRule {
  const address = usableEmail(person);
  if (address) return { kind: "has_email", address };
  if (finders === null) return { kind: "loading" };
  const name = firstName(person.name);
  if (!finders.length) {
    return {
      kind: "nothing_connected",
      text: `We found no public email for ${name}. Connect Apollo or Hunter and we can look there too. They do not have everyone.`,
    };
  }
  if (lookup?.result === "no_credit") {
    return {
      kind: "no_credit",
      provider: lookup.provider,
      text: `Your ${PROVIDER_NAMES[lookup.provider] ?? lookup.provider} account has no searches left.`,
    };
  }
  if (lookup?.result === "nothing") {
    return {
      kind: "nothing_found",
      text: `${named(finders, "and")} ${finders.length > 1 ? "have" : "has"} no email for ${name}.`,
    };
  }
  return {
    kind: "not_looked",
    text: `We can look in ${named(finders, "or")}. It may not have ${name}.`,
  };
}

/** The finder that said it has no searches left, from the API's words for a
 * rejected lookup (402 or 429). Null when the failure was something else. */
export function outOfCredit(message: string): string | null {
  const match = /(Apollo|Hunter|Prospeo) rejected this request \((?:402|429)\)/i.exec(message);
  return match?.[1] ? match[1].toLowerCase() : null;
}

export interface Reach {
  label: "Email" | "Contact form" | "LinkedIn" | "GitHub" | "Website" | "Not found";
  href: string | null;
}

/** Public pages she can use herself. No message is written for these. */
export function publicWays(person: MeetPerson): { label: string; href: string }[] {
  const ways: { label: string; href: string }[] = [];
  const contact = person.contact_url ?? person.links?.contact;
  if (contact) ways.push({ label: "Contact form", href: contact });
  if (person.links?.linkedin) ways.push({ label: "LinkedIn", href: person.links.linkedin });
  return ways;
}

export function reachOf(person: MeetPerson): Reach {
  if (usableEmail(person)) return { label: "Email", href: null };
  const way = publicWays(person)[0];
  if (way) return { label: way.label as Reach["label"], href: way.href };
  return { label: "Not found", href: null };
}
