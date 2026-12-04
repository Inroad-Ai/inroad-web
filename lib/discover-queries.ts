import type { DiscoverQuery } from "@/lib/api-client/client";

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
