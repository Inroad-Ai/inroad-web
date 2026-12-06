import type { Person } from "@/lib/types";

/** The people picked to contact about the role, first pick first. */
export function contactPicks(people: Person[]): Person[] {
  return people
    .filter((person) => person.contact_rank !== null)
    .sort((a, b) => (a.contact_rank ?? 0) - (b.contact_rank ?? 0));
}

/** The picks other than this person, in rank order: who else to try. */
export function otherPicks(people: Person[], personId: string): Person[] {
  return contactPicks(people).filter((person) => person.id !== personId);
}

/** A LinkedIn people search the user opens themselves. Nothing is fetched. */
export function linkedInSearchUrl(title: string, company: string): string {
  const keywords = encodeURIComponent(`${title} ${company}`);
  return `https://www.linkedin.com/search/results/people/?keywords=${keywords}`;
}

/** Where a pick was found, in plain words. */
export function contactSourceLabel(source: string | null): string {
  if (!source) return "the company's site";
  if (source.startsWith("job-posting")) return "the job posting";
  if (source.startsWith("hunter")) return "your Hunter key";
  if (source.startsWith("apollo")) return "your Apollo key";
  if (source.startsWith("prospeo")) return "your Prospeo key";
  if (source.startsWith("linkedin-search")) {
    return source.includes("+hunter")
      ? "a LinkedIn search, email from your Hunter key"
      : source.includes("+apollo")
        ? "a LinkedIn search, email from your Apollo key"
        : source.includes("+prospeo")
          ? "a LinkedIn search, email from your Prospeo key"
          : "a LinkedIn search";
  }
  const enriched = source.includes("+hunter")
    ? ", email from your Hunter key"
    : source.includes("+apollo")
      ? ", email from your Apollo key"
      : source.includes("+prospeo")
        ? ", email from your Prospeo key"
        : "";
  return `the company's site${enriched}`;
}
