/** How "Found for you" lays out what was found. */

import type { FoundSuggestion } from "@/lib/api-client/profile-found";

export interface FoundGroups {
  /** One row each: a detail, a project, a job or a school. */
  rows: FoundSuggestion[];
  /** Skills come by the dozen, so they are taken or refused together. */
  skills: FoundSuggestion[];
}

export function groupFound(items: FoundSuggestion[]): FoundGroups {
  return {
    rows: items.filter((item) => item.kind !== "skill"),
    skills: items.filter((item) => item.kind === "skill"),
  };
}

/** What "Add all" takes: nothing that would replace something already written. */
export function addable(items: FoundSuggestion[]): string[] {
  return items.filter((item) => !item.current).map((item) => item.id);
}

/** The API's source names are headings; inside a sentence two of them read differently. */
const IN_A_SENTENCE: Record<string, string> = {
  "Your website": "your website",
  "Your resume": "your resume",
  "Link you added": "a link you added",
};

/** Where the details came from, as a phrase: "GitHub, Gravatar and your website". */
export function foundSources(items: FoundSuggestion[]): string {
  const names = [
    ...new Set(items.map((item) => IN_A_SENTENCE[item.source_name] ?? item.source_name)),
  ];
  const last = names.pop();
  if (!last) return "";
  return names.length ? `${names.join(", ")} and ${last}` : last;
}
