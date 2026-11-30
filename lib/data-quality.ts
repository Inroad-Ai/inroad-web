import { absenceMessage } from "@/lib/people-status";
import type { CoverageStatus, PeopleState, PeopleStatus, ResearchCoverage } from "@/lib/types";

export type QualityStatus = "found" | "uncertain" | "not_found" | "not_researched" | "failed";
export type QualityTone = "teal" | "amber" | "faint" | "rose";

export interface QualityChip {
  key: string;
  label: string;
  status: QualityStatus;
  statusLabel: string;
  tone: QualityTone;
  /** Why research ended up here, in the pipeline's words. */
  reason: string | null;
  items: number;
}

const FROM_COVERAGE: Record<CoverageStatus, QualityStatus> = {
  found_verified: "found",
  found_uncertain: "uncertain",
  not_found: "not_found",
  not_researched: "not_researched",
  collection_failed: "failed",
};

const STATUS_LABEL: Record<QualityStatus, string> = {
  found: "Found",
  uncertain: "Uncertain",
  not_found: "Not found",
  not_researched: "Not researched",
  failed: "Failed",
};

const STATUS_TONE: Record<QualityStatus, QualityTone> = {
  found: "teal",
  uncertain: "amber",
  not_found: "faint",
  not_researched: "faint",
  failed: "rose",
};

/** Problems first, so the row leads with what needs a look. */
const STATUS_ORDER: QualityStatus[] = [
  "failed",
  "uncertain",
  "not_found",
  "not_researched",
  "found",
];

/** What the People chip says for each people_status state. */
const FROM_PEOPLE: Record<PeopleState, { status: QualityStatus; label: string }> = {
  found: { status: "found", label: "Found" },
  none_listed: { status: "not_found", label: "Not found" },
  no_page: { status: "not_found", label: "Not found" },
  not_collected: { status: "not_researched", label: "Not collected" },
  suppressed: { status: "not_researched", label: "Not listed" },
  failed: { status: "failed", label: "Failed" },
};

const PEOPLE_KEY = "people";

function categoryLabel(key: string): string {
  const spaced = key.replace(/[_-]+/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function chip(key: string, status: QualityStatus, reason: string | null, items: number) {
  return {
    key,
    label: categoryLabel(key),
    status,
    statusLabel: STATUS_LABEL[status],
    tone: STATUS_TONE[status],
    reason: reason?.trim() ? reason.trim() : null,
    items,
  };
}

/** The People chip as people_status reports it, so it cannot contradict the
 * people list. The dossier's own coverage entry only supplies the item count. */
function peopleChip(status: PeopleStatus, coverage: ResearchCoverage | undefined): QualityChip {
  const { status: quality, label } = FROM_PEOPLE[status.state] ?? FROM_PEOPLE.not_collected;
  const { text, reason } = absenceMessage(status, "");
  const found = status.state === "found";
  return {
    ...chip(
      PEOPLE_KEY,
      quality,
      found ? null : [text, reason].filter(Boolean).join(" "),
      found ? (coverage?.items ?? 0) : 0,
    ),
    statusLabel: label,
  };
}

/** One chip per dossier category: what research did for it. Sources listed
 * under not_collected that coverage does not mention count as not researched.
 * With a people_status, the People chip follows it rather than the coverage. */
export function qualityChips(
  coverage: Record<string, ResearchCoverage> | undefined,
  notCollected: Record<string, string> | undefined,
  peopleStatus?: PeopleStatus | null,
): QualityChip[] {
  const chips: QualityChip[] = Object.entries(coverage ?? {}).map(([key, entry]) =>
    chip(key, FROM_COVERAGE[entry.status] ?? "not_researched", entry.reason, entry.items),
  );
  for (const [key, reason] of Object.entries(notCollected ?? {})) {
    if (!coverage || !(key in coverage)) chips.push(chip(key, "not_researched", reason, 0));
  }
  if (peopleStatus) {
    const next = peopleChip(peopleStatus, coverage?.[PEOPLE_KEY]);
    const at = chips.findIndex((entry) => entry.key === PEOPLE_KEY);
    if (at >= 0) chips[at] = next;
    else chips.push(next);
  }
  return chips.sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      a.label.localeCompare(b.label),
  );
}

/** Failures worth listing: non-empty, each once. */
export function cleanFailures(failures: string[] | undefined): string[] {
  return Array.from(new Set((failures ?? []).map((item) => item.trim()).filter(Boolean)));
}
