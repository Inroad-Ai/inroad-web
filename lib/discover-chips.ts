import type { DiscoverChip } from "@/lib/api-client/client";

export const INITIAL_CHIPS = 8;

const RELEVANCE_LABELS: Record<DiscoverChip["relevance"], string> = {
  best: "Best match",
  good: "Good match",
  explore: "Explore",
};

const FIELD_NAMES: Record<string, string> = {
  target_roles: "target roles",
  skills: "skills",
  location: "location",
  work_preference: "work preference",
  regions: "regions",
};

export function relevanceLabel(relevance: DiscoverChip["relevance"]): string {
  return RELEVANCE_LABELS[relevance];
}

/** The first chips, or all of them once the user asks for more. */
export function visibleChips(chips: DiscoverChip[], expanded: boolean): DiscoverChip[] {
  return expanded ? chips : chips.slice(0, INITIAL_CHIPS);
}

/** "target roles and skills", "location, skills and regions". */
export function missingText(fields: string[]): string {
  const names = fields.map((field) => FIELD_NAMES[field] ?? field.replace(/_/g, " "));
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Starter chips are catalog cards, not built from the profile. */
export function isPersonal(chip: DiscoverChip): boolean {
  return chip.kind !== "starter";
}
