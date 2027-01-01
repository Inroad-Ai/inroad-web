import type { PrefillRow, UnderstandResult } from "@/lib/api-client/pending-paths";
import type { components } from "@/lib/api-client/schema";

export type ConfirmedAnswers = components["schemas"]["ConfirmedAnswers"];

const NOT_STATED = "Not stated";

export function splitFullName(name: string | null | undefined): [string, string] {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return [parts[0] ?? "", parts.slice(1).join(" ")];
}

export const hasFullName = (name: string | null | undefined): boolean =>
  splitFullName(name)[1] !== "";

const stated = (result: UnderstandResult, label: string): string | null => {
  const value = result.about.find((row) => row.label === label)?.value?.trim();
  return value && value !== NOT_STATED ? value : null;
};

/** What the answers were read as, ready to save on the draft. Null when there is still no
 * first and last name, which the profile needs. */
export function confirmAnswers(input: {
  result: UnderstandResult;
  name: string | null;
  rows: PrefillRow[];
  intent?: Record<string, unknown>;
}): { name: string; confirmed: ConfirmedAnswers } | null {
  const { result, rows } = input;
  const name = input.name?.trim() || stated(result, "Name");
  if (!name || !hasFullName(name)) return null;
  const fields = result.fields;
  // Someone who only says "find my next role" is searching for the work they do now.
  const heldRole = rows.find((row) => row.key === "role")?.value?.trim() || stated(result, "Role");
  return {
    name,
    confirmed: {
      fields: {
        target_roles: fields.target_roles.length ? fields.target_roles : heldRole ? [heldRole] : [],
        work_preference: fields.work_preference,
        regions: fields.regions,
        location: fields.location,
        years_experience: fields.years_experience,
        skills: fields.skills,
      },
      intent: input.intent ?? {},
    },
  };
}

/** What is kept for someone who skips "In your own words": nothing read, only the role
 * found in step 1 as the job title to start from. Later screens ask for the rest. */
export function skippedAnswers(
  rows: readonly Pick<PrefillRow, "key" | "value">[],
): ConfirmedAnswers {
  const heldRole = rows.find((row) => row.key === "role")?.value?.trim();
  return {
    fields: {
      target_roles: heldRole ? [heldRole] : [],
      work_preference: [],
      regions: [],
      location: null,
      years_experience: null,
      skills: [],
    },
    intent: {},
  };
}
