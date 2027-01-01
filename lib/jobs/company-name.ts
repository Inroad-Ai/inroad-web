import { companyDisplayName } from "@/lib/company-brief";

interface Named {
  domain: string;
  homepage_title: string | null;
}

/** A title this short is a name more often than a slogan. */
const NAME_WORDS = 2;
const INITIALS = 3;
/** companyDisplayName gives the bare address for a title whose every part is longer than this. */
const LONGEST_NAME = 40;

const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);
const rootOf = (domain: string) => domain.replace(/^www\./i, "").split(".")[0] ?? "";

/** "quick-release.co.uk" is "Quick release", "ii.co.uk" is "II". */
function fromAddress(domain: string): string {
  const root = rootOf(domain).replace(/[-_]+/g, " ").trim();
  if (!root) return domain;
  if (root.length <= INITIALS) return root.toUpperCase();
  return root.charAt(0).toUpperCase() + root.slice(1);
}

/** Whether a page title's words are the company's name: they share the web address, spell it
 * with their first letters, or are too short to be a slogan. */
function isName(title: string, domain: string): boolean {
  const root = squash(rootOf(domain));
  const said = squash(title);
  const words = wordsOf(title);
  const initials = words.map((word) => word.charAt(0).toLowerCase()).join("");
  return (
    said.includes(root) ||
    (said.length >= INITIALS && root.includes(said)) ||
    initials === root ||
    words.length <= NAME_WORDS
  );
}

const isTooLong = (title: string | null) => (title?.trim().length ?? 0) > LONGEST_NAME;

/** A company's name for a job. A homepage title that is only a slogan, such as "Your AI
 * platform for Productization", gives way to the web address. */
export function jobCompanyName(row: Named): string {
  const title = companyDisplayName(row);
  if (title === row.domain) return isTooLong(row.homepage_title) ? fromAddress(row.domain) : title;
  return isName(title, row.domain) ? title : fromAddress(row.domain);
}

/** The same name for a company already read in full: one its own pages state is kept. */
export function readCompanyName(name: string, row: Named): string {
  return name === companyDisplayName(row) ? jobCompanyName(row) : name;
}
