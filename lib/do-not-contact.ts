export interface NeverEntry {
  kind: "email" | "domain";
  value: string;
}

/** What someone typed, as the never-contact list stores it: an address, or a
 * company's domain. A pasted web address is cut down to its domain. Null when
 * it is neither, such as a person's name. */
export function neverEntry(typed: string): NeverEntry | null {
  const text = typed.trim().toLowerCase();
  if (!text || /\s/.test(text)) return null;
  const at = text.lastIndexOf("@");
  if (at > 0) {
    return isDomain(text.slice(at + 1)) ? { kind: "email", value: text } : null;
  }
  const host = text
    .slice(at + 1)
    .replace(/^[a-z]+:\/\//, "")
    .split(/[/?#:]/)[0]
    .replace(/^www\./, "");
  return isDomain(host) ? { kind: "domain", value: host } : null;
}

const isDomain = (value: string) => /^[^.@]+(\.[^.@]+)+$/.test(value);

/** Whether the list covers this address, or the company's own site. Matches
 * the API: an address exactly, or its whole domain. */
export function isNeverContact(
  entries: readonly NeverEntry[],
  address: string | null | undefined,
  website?: string | null,
): boolean {
  const email = address?.trim().toLowerCase() ?? "";
  const site = website ? neverEntry(website) : null;
  const domains = [email.split("@")[1], site?.kind === "domain" ? site.value : undefined];
  return entries.some((entry) =>
    entry.kind === "email" ? entry.value === email : domains.includes(entry.value),
  );
}
