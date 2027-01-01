/** Step 1 while the lookup runs: facts are merged in source by source as the API saves them,
 * and what the person changed in the meantime is never overwritten. */

import type { LoaderStep, LoaderStepState } from "@/components/ui/PipelineLoader";
import type { OnboardingDraft, PrefillRow } from "@/lib/api-client/pending-paths";
import type { components } from "@/lib/api-client/schema";

import { describeKeys, lookedSources, sourceLabel, type Looked, type ResumeShape } from "./summary";

export type LookupSource = components["schemas"]["LookupSource"];

/** How often to ask again. An API without `sources` saves everything at the end, so asking
 * often there gains nothing. */
export const POLL_LIVE_MS = 1000;
export const POLL_OLD_MS = 2000;
export const POLL_WINDOW_MS = 20_000;

/** The API lists `sources` (possibly empty) since it saves facts source by source. */
export const isLive = (draft: Pick<OnboardingDraft, "sources"> | null | undefined): boolean =>
  Array.isArray(draft?.sources);

type Facts = Pick<OnboardingDraft, "rows" | "name" | "about">;

const valueOf = (rows: readonly PrefillRow[], key: string) =>
  rows.find((row) => row.key === key)?.value?.trim() ?? "";

/** What the person changed from one version to the next: row keys, "name" and "about". */
export function editedKeys(before: Facts, after: Partial<Facts>): string[] {
  const out: string[] = [];
  if (after.rows) {
    const keys = new Set([...before.rows, ...after.rows].map((row) => row.key));
    for (const key of keys) {
      if (valueOf(before.rows, key) !== valueOf(after.rows, key)) out.push(key);
    }
  }
  if (after.name !== undefined && (after.name ?? "").trim() !== (before.name ?? "").trim()) {
    out.push("name");
  }
  if (after.about !== undefined && after.about.trim() !== before.about.trim()) {
    out.push("about");
  }
  return out;
}

/** The newest lookup on top of what is on screen. Rows, name and bio the person changed stay
 * as they are, including a row they removed; a typed bio is never replaced. */
export function mergeLookup(
  current: Facts & Pick<OnboardingDraft, "sources">,
  latest: Facts & Pick<OnboardingDraft, "sources">,
  edited: ReadonlySet<string>,
): Facts & Pick<OnboardingDraft, "sources"> {
  const rows = [
    ...latest.rows.filter((row) => !edited.has(row.key)),
    ...current.rows.filter((row) => edited.has(row.key)),
  ];
  const name = edited.has("name") ? current.name : (latest.name ?? current.name);
  const about = edited.has("about") || current.about.trim() ? current.about : latest.about;
  return { rows, name, about, sources: latest.sources ?? current.sources };
}

/** Row keys whose value arrived or changed between two polls, with that value. */
export function arrivals(
  before: readonly PrefillRow[],
  after: readonly PrefillRow[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const row of after) {
    const value = row.value?.trim();
    if (!value || row.source === "told") continue;
    if (valueOf(before, row.key) !== value) out[row.key] = value;
  }
  return out;
}

/** "Found your name, location and 1 link." for screen readers. Empty when nothing arrived. */
export function arrivalMessage(keys: readonly string[], nameArrived: boolean): string {
  const all = nameArrived ? ["name", ...keys] : [...keys];
  const words = describeKeys(all);
  return words ? `Found ${words.charAt(0).toLowerCase()}${words.slice(1)}.` : "";
}

export interface LookedLine extends Looked {
  state: LookupSource["state"];
}

const STATE_TEXT: Record<Exclude<LookupSource["state"], "found">, string> = {
  waiting: "Waiting",
  reading: "Reading now",
  nothing: "Nothing found",
};

/** "Where we looked". With `sources`, every source and how far it got, then anything else
 * the person added (a pasted link, a resume). Without, only the places that returned facts. */
export function lookedLines(
  sources: readonly LookupSource[] | undefined,
  rows: readonly Pick<PrefillRow, "key" | "value" | "source" | "source_name">[],
  resume: ResumeShape | null | undefined,
): LookedLine[] {
  const found = lookedSources(rows, resume);
  if (!sources) return found.map((item) => ({ ...item, state: "found" }));
  const lines: LookedLine[] = sources.map((source) => {
    const label = sourceLabel(source.key);
    if (source.state !== "found")
      return { label, found: STATE_TEXT[source.state], state: source.state };
    const fromRows = found.find((item) => item.label === label)?.found;
    return {
      label,
      found: describeKeys(source.keys ?? []) || fromRows || "Details about you",
      state: "found",
    };
  });
  const listed = new Set(lines.map((line) => line.label));
  return [
    ...lines,
    ...found
      .filter((item) => !listed.has(item.label))
      .map((item) => ({ ...item, state: "found" as const })),
  ];
}

const STEP_STATE: Record<LookupSource["state"], LoaderStepState> = {
  waiting: "pending",
  reading: "running",
  found: "done",
  nothing: "done",
};

/** The places being read, as steps for the shared loader. */
export const lookupSteps = (lines: readonly LookedLine[]): LoaderStep[] =>
  lines.map((line) => ({
    key: line.label,
    label: line.label,
    detail: line.found,
    state: STEP_STATE[line.state],
  }));
