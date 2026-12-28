import type { JobPeopleRun } from "@/lib/api-client/client";

const STAGE_LINES = {
  company: "Reading the company first. This can take a minute or two.",
  team_page: "Reading their team page.",
  web: "Looking on public pages. This takes about a minute.",
} as const;

export const isSearching = (run: JobPeopleRun | null): boolean =>
  run?.status === "pending" || run?.status === "running";

export function searchingLine(run: JobPeopleRun | null): string {
  return run?.stage ? STAGE_LINES[run.stage] : "Starting to look.";
}

/** What a finished search says when nobody can be written to about the job. */
export function nobodyLine(run: JobPeopleRun, company: string): string {
  if (run.status === "failed") {
    return run.error ?? "The search did not finish. Try again in a few minutes.";
  }
  return `Nobody at ${company} who hires for this job is named on public pages.`;
}

/** A way in as a link; the general address opens an email. */
export function wayHref(way: NonNullable<JobPeopleRun["ways"]>[number]): string {
  return way.kind === "email" ? `mailto:${way.value}` : way.value;
}
