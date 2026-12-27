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

/** A connected email finder, and when it was last connected. */
export interface Finder {
  id: string;
  since: string;
}

export type EmailRule =
  | { kind: "has_email"; address: string }
  | { kind: "loading" }
  | { kind: "nothing_connected"; text: string }
  | { kind: "not_looked"; text: string }
  | { kind: "nothing_found"; text: string }
  | { kind: "no_credit"; text: string; provider: string };

type Address = Pick<MeetPerson, "email" | "email_status" | "outcome">;

export const usableEmail = (person: Address): string | null =>
  person.email && person.email_status !== "bounced" && person.outcome !== "bounced"
    ? person.email
    : null;

const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/** The connected finders, in the order the API asks them. */
export const connectedFinders = (
  connections: { provider: string; status: string; created_at: string }[],
): Finder[] =>
  Object.keys(PROVIDER_NAMES).flatMap((id) => {
    const row = connections.find((c) => c.provider === id && c.status === "connected");
    return row ? [{ id, since: row.created_at }] : [];
  });

const named = (finders: Finder[], joiner: "or" | "and"): string => {
  const names = finders.map(({ id }) => PROVIDER_NAMES[id] ?? id);
  const last = names.pop() ?? "";
  return names.length ? `${names.join(", ")} ${joiner} ${last}` : last;
};

/** `outOfCredit` is the finder that just said it has no searches left. */
export function emailRule(
  person: Address & Pick<MeetPerson, "name" | "email_checked_at">,
  finders: Finder[] | null,
  outOfCredit: string | null = null,
): EmailRule {
  const address = usableEmail(person);
  if (address) return { kind: "has_email", address };
  if (finders === null) return { kind: "loading" };
  const name = firstName(person.name);
  if (!finders.length) {
    const missing = person.email
      ? `The email we had for ${name} did not work.`
      : `We found no public email for ${name}.`;
    return {
      kind: "nothing_connected",
      text: `${missing} Connect Apollo or Hunter and we can look there too. They do not have everyone.`,
    };
  }
  if (outOfCredit) {
    return {
      kind: "no_credit",
      provider: outOfCredit,
      text: `Your ${PROVIDER_NAMES[outOfCredit] ?? outOfCredit} account has no searches left.`,
    };
  }
  // An address that bounced was found, not missed, and a finder connected
  // after the last lookup was never asked.
  const checked = person.email ? null : person.email_checked_at;
  if (checked && finders.every(({ since }) => Date.parse(since) <= Date.parse(checked))) {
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

/** The finder named in the API's answer that an account has no searches left. */
export const finderIn = (message: string): string | null =>
  Object.keys(PROVIDER_NAMES).find((id) => message.includes(PROVIDER_NAMES[id] ?? id)) ?? null;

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
