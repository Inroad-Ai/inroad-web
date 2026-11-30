import type { DiscoverQuery } from "@/lib/api-client/client";

export const CATEGORY_ORDER = ["industry_location", "signal", "role", "visa_sponsor"] as const;

const CATEGORY_TITLES: Record<string, string> = {
  industry_location: "By industry and city",
  signal: "By signal",
  role: "By role",
  visa_sponsor: "Visa sponsors",
};

export interface QueryGroup {
  category: string;
  title: string;
  queries: DiscoverQuery[];
}

export function categoryTitle(category: string): string {
  return CATEGORY_TITLES[category] ?? category.replace(/_/g, " ");
}

/** Known categories first in a fixed order, then any new one the catalog adds. */
export function groupQueries(queries: DiscoverQuery[]): QueryGroup[] {
  const byCategory = new Map<string, DiscoverQuery[]>();
  for (const query of queries) {
    byCategory.set(query.category, [...(byCategory.get(query.category) ?? []), query]);
  }
  const known: string[] = CATEGORY_ORDER.filter((category) => byCategory.has(category));
  const extra = [...byCategory.keys()].filter((category) => !known.includes(category));
  return [...known, ...extra].map((category) => ({
    category,
    title: categoryTitle(category),
    queries: byCategory.get(category) ?? [],
  }));
}

/** "10" -> "10", ["a","b"] -> "a, b" for showing a card's filters. */
export function filterText(value: string | number | string[]): string {
  return Array.isArray(value) ? value.join(", ") : String(value);
}

/** The role card whose keywords appear in one of the user's target roles. */
export function cardForRoles(queries: DiscoverQuery[], roles: string[]): DiscoverQuery | null {
  const wanted = roles.map((role) => role.toLowerCase());
  return (
    queries.find((query) => {
      if (query.category !== "role") return false;
      const keywords = filterText(query.filters.role_keyword ?? "")
        .toLowerCase()
        .split(", ")
        .filter(Boolean);
      return keywords.some((word) => wanted.some((role) => role.includes(word)));
    }) ?? null
  );
}
