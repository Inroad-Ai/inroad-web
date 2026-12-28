import type { Workplace } from "@/lib/types/company";

export interface JobFilters {
  workplace?: Workplace;
  postedWithinDays?: number;
}

export const NO_FILTERS: JobFilters = {};

export const isFiltered = (filters: JobFilters): boolean =>
  filters.workplace !== undefined || filters.postedWithinDays !== undefined;

export const WORKPLACE_WORDS: Record<Workplace, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On site",
};

export const POSTED_WITHIN: { days: number; label: string }[] = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
];
