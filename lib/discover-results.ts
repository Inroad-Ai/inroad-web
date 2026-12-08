import type { DiscoverResultItem } from "@/lib/api-client/client";

export type SortKey = "list" | "fit" | "newest";

export interface ResultFilters {
  mode: string | null;
  location: string | null;
  seniority: string | null;
  skills: string[];
  withinDays: number | null;
  sort: SortKey;
}

export const NO_FILTERS: ResultFilters = {
  mode: null,
  location: null,
  seniority: null,
  skills: [],
  withinDays: null,
  sort: "list",
};

export function hasFilters(filters: ResultFilters): boolean {
  return (
    filters.mode !== null ||
    filters.location !== null ||
    filters.seniority !== null ||
    filters.skills.length > 0 ||
    filters.withinDays !== null
  );
}

const DAY_MS = 86_400_000;

/** Whole days from a "YYYY-MM-DD" date to today, never negative; null if unreadable. */
export function daysSince(date: string | null | undefined, now: Date = new Date()): number | null {
  if (!date) return null;
  const posted = Date.parse(`${date.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(posted)) return null;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.round((today - posted) / DAY_MS));
}

export function agoText(date: string | null | undefined, now: Date = new Date()): string | null {
  const days = daysSince(date, now);
  if (days === null) return null;
  if (days === 0) return "Today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

export function fitOf(item: DiscoverResultItem): number {
  return Math.round(item.score * 100);
}

/** Client-side filtering and sorting; no server call. */
export function applyFilters(
  items: DiscoverResultItem[],
  filters: ResultFilters,
  now: Date = new Date(),
): DiscoverResultItem[] {
  const kept = items.filter((item) => {
    if (filters.mode && item.workplace_type !== filters.mode) return false;
    if (filters.location && item.posting_city !== filters.location) return false;
    if (filters.seniority && item.seniority !== filters.seniority) return false;
    if (filters.skills.some((skill) => !(item.matched_skills ?? []).includes(skill))) return false;
    if (filters.withinDays !== null) {
      const age = daysSince(item.posting_date, now);
      if (age === null || age > filters.withinDays) return false;
    }
    return true;
  });
  if (filters.sort === "fit") return [...kept].sort((a, b) => b.score - a.score);
  if (filters.sort === "newest") {
    return [...kept].sort((a, b) => (b.posting_date ?? "").localeCompare(a.posting_date ?? ""));
  }
  return kept;
}

/** Adds companies not already listed, after the existing rows so none move. */
export function mergeLive(
  current: DiscoverResultItem[],
  incoming: DiscoverResultItem[],
): { items: DiscoverResultItem[]; added: DiscoverResultItem[] } {
  const seen = new Set(current.map((item) => item.domain.toLowerCase()));
  const added: DiscoverResultItem[] = [];
  for (const item of incoming) {
    const key = item.domain.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    added.push(item);
  }
  return { items: [...current, ...added], added };
}

/** Which active filter to drop first to widen the search, for the empty state. */
export function dropSuggestions(filters: ResultFilters): { label: string; next: ResultFilters }[] {
  const out: { label: string; next: ResultFilters }[] = [];
  if (filters.mode) out.push({ label: `any work mode`, next: { ...filters, mode: null } });
  if (filters.location) out.push({ label: "any location", next: { ...filters, location: null } });
  if (filters.seniority) out.push({ label: "any level", next: { ...filters, seniority: null } });
  if (filters.skills.length > 0)
    out.push({ label: "any skills", next: { ...filters, skills: [] } });
  if (filters.withinDays !== null) {
    out.push({ label: "any date", next: { ...filters, withinDays: null } });
  }
  return out;
}

const COUNTS_KEY = "inroad:chip-counts";

/** Companies found per chip this session, kept so the chips page can show them. */
export function readChipCounts(): Record<string, number> {
  try {
    const raw = window.sessionStorage.getItem(COUNTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function writeChipCount(slug: string, count: number): void {
  try {
    window.sessionStorage.setItem(
      COUNTS_KEY,
      JSON.stringify({ ...readChipCounts(), [slug]: count }),
    );
  } catch {
    // Storage can be blocked; the badge is optional.
  }
}
