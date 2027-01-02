/** A running job search, worked out from what has really arrived. */

import type { RailStep } from "@/components/ui/StepRail";
import type { JobStep, Profile } from "@/lib/api-client/client";
import { capital } from "@/lib/data/conversations";
import type { MatchSummary } from "@/lib/data/types";
import { joinList, jobWhere } from "@/lib/onboarding/summary";
import type { Company } from "@/lib/types";

type Search = Pick<
  MatchSummary,
  "state" | "stage" | "steps" | "found" | "read" | "leftOut" | "stopped"
>;

/** The run's jobs out of a page of them, in the order the run gives. */
export function jobsOf<T extends Pick<Company, "id">>(rows: T[], ids: string[]): T[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** Whether the person had jobs before this search began. */
export function hadJobsBefore(
  rows: Pick<Company, "created_at">[],
  startedAt: string | undefined,
): boolean {
  return rows.some((row) => startedAt && Date.parse(row.created_at) < Date.parse(startedAt));
}

const LOOKING = "Searching company job pages and checking which openings fit you";

/** What the search is doing now: in the words it reports, else from the stage it is at. */
export function stripSteps(search: Search): JobStep[] {
  if (search.steps?.length) return search.steps;
  const step = (label: string, state: JobStep["state"]): JobStep => ({
    label,
    state,
    detail: null,
  });
  if (search.stage === "researching") {
    return [step(LOOKING, "done"), step("Reading about each company", "running")];
  }
  return [step(LOOKING, "running")];
}

/** What the person told us, listed after the steps. */
export const ASKED: RailStep = {
  id: "asked",
  label: "What you asked for",
  icon: "file",
  state: "done",
  count: null,
};

/** The steps beside the results. A step scrolls to its part of the page. None found is only
 * said once the step has ended. */
export function railSteps(search: Search): RailStep[] {
  const found = search.found?.length ?? 0;
  const read = search.read?.length ?? 0;
  const left = search.leftOut.reduce((sum, entry) => sum + (entry.count ?? 1), 0);
  const ended = search.state !== "running";
  const reading = !ended && search.stage === "researching";
  const counted = (count: number, over: boolean) => (count > 0 || over ? count : null);
  // A stopped search reads no more of them.
  const unread = Boolean(search.stopped) && read === 0;
  return [
    {
      id: "jobs",
      label: "Jobs",
      icon: "briefcase",
      state: ended || reading ? "done" : "running",
      count: counted(found, ended || reading),
    },
    {
      id: "read",
      label: "Companies",
      icon: "building",
      state: reading ? "running" : ended && !unread ? "done" : "pending",
      count: counted(read, ended && !unread),
    },
    {
      id: "left",
      label: "Left out",
      icon: "filter",
      state: ended || reading ? "done" : left > 0 ? "running" : "pending",
      count: counted(left, ended || reading),
    },
  ];
}

const SKILLS = 4;

/** What the search works from: the roles, then where and the first few skills. */
export function askedFor(
  profile: Pick<Profile, "target_roles" | "work_preference" | "location" | "regions" | "skills">,
): { roles: string; rest: string } {
  const where = jobWhere({
    work: profile.work_preference,
    home: profile.location ?? "",
    regions: profile.regions ?? [],
  });
  const skills = (profile.skills ?? []).slice(0, SKILLS).join(", ");
  return {
    roles: joinList(profile.target_roles),
    rest: [capital(where), skills].filter(Boolean).join(" · "),
  };
}
