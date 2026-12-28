/** Find a job: the choices on its screen. */

import type { RegionOption, WorkPreferenceOption } from "@/lib/onboarding";

export const WORK_MODES: { value: WorkPreferenceOption; label: string }[] = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
  { value: "relocation", label: "Open to relocation" },
];

export const JOB_REGIONS: { value: RegionOption; label: string }[] = [
  { value: "uae", label: "UAE" },
  { value: "gulf_saudi", label: "Saudi Arabia" },
  { value: "europe", label: "Europe" },
  { value: "uk", label: "UK" },
  { value: "middle_east", label: "Middle East" },
  { value: "us", label: "United States" },
  { value: "canada", label: "Canada" },
  { value: "pakistan", label: "Pakistan" },
  { value: "worldwide", label: "Anywhere" },
];

const SHORT_REGIONS = 4;

export const workLabel = (value: WorkPreferenceOption): string =>
  WORK_MODES.find((mode) => mode.value === value)?.label ?? value;

export const regionLabel = (value: RegionOption): string =>
  JOB_REGIONS.find((region) => region.value === value)?.label ?? value;

/** On a phone: the first four and any picked, until "More places" is tapped. */
export function visibleRegions(selected: readonly RegionOption[], expanded: boolean) {
  if (expanded) return JOB_REGIONS;
  return JOB_REGIONS.filter(
    (region, index) => index < SHORT_REGIONS || selected.includes(region.value),
  );
}

export function toggleWork(
  selected: readonly WorkPreferenceOption[],
  value: WorkPreferenceOption,
): WorkPreferenceOption[] {
  return selected.includes(value)
    ? selected.filter((each) => each !== value)
    : WORK_MODES.map((mode) => mode.value).filter((v) => v === value || selected.includes(v));
}

const same = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

/** Titles to offer as chips, without repeats, in the order given. */
export function titleChoices(...groups: (readonly (string | null | undefined)[])[]): string[] {
  const out: string[] = [];
  for (const title of groups.flat()) {
    const text = title?.trim();
    if (text && !out.some((each) => same(each, text))) out.push(text);
  }
  return out;
}

export function toggleTitle(selected: readonly string[], title: string): string[] {
  return selected.some((each) => same(each, title))
    ? selected.filter((each) => !same(each, title))
    : [...selected, title.trim()];
}

export const MAX_TITLE = 120;
