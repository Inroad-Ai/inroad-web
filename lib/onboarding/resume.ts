/** The resume kept in the setup draft, and what the screens show of it. */

import type { ResumeParseResult } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

import { jobsOldestFirst } from "./greeting";
import { resumeCounts } from "./summary";

export type DraftResume = components["schemas"]["DraftResume"];

/** The API's limits on each list. */
const LIMITS = {
  skills: 100,
  work_history: 30,
  education: 10,
  projects: 20,
  certificates: 30,
  languages: 20,
} as const;

/** Sent to remove a stored resume: the API drops it when every list is empty. */
export const EMPTY_RESUME: Required<DraftResume> = {
  skills: [],
  work_history: [],
  education: [],
  projects: [],
  certificates: [],
  languages: [],
};

const same = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

/** Values without blanks or repeats, ignoring case, first spelling kept. */
export function mergeSkills(...lists: (readonly string[] | undefined)[]): string[] {
  const out: string[] = [];
  for (const skill of lists.flatMap((list) => list ?? [])) {
    const text = skill.trim();
    if (text && !out.some((each) => same(each, text))) out.push(text);
  }
  return out;
}

export function resumeFromParse(parsed: ResumeParseResult): Required<DraftResume> {
  return clampResume(parsed);
}

/** Every list cut to the API's limits, skills without repeats. */
export function clampResume(resume: DraftResume): Required<DraftResume> {
  return {
    skills: mergeSkills(resume.skills).slice(0, LIMITS.skills),
    work_history: (resume.work_history ?? []).slice(0, LIMITS.work_history),
    education: (resume.education ?? []).slice(0, LIMITS.education),
    projects: (resume.projects ?? []).slice(0, LIMITS.projects),
    certificates: (resume.certificates ?? []).slice(0, LIMITS.certificates),
    languages: (resume.languages ?? []).slice(0, LIMITS.languages),
  };
}

/** What a pasted link adds besides its rows: the page's description when nothing is
 * written yet, and a resume found on the site when none was added. */
export function linkAdditions(
  current: { about: string; resume?: DraftResume | null },
  read: { about?: string | null; resume?: DraftResume | null },
): { about?: string; resume?: Required<DraftResume> } {
  const added: { about?: string; resume?: Required<DraftResume> } = {};
  const about = read.about?.trim();
  if (about && !current.about.trim()) added.about = about;
  if (hasResume(read.resume) && !hasResume(current.resume)) {
    added.resume = clampResume(read.resume);
  }
  return added;
}

export function hasResume(resume: DraftResume | null | undefined): resume is DraftResume {
  return Boolean(
    resume &&
    Object.keys(LIMITS).some((key) => (resume[key as keyof DraftResume]?.length ?? 0) > 0),
  );
}

/** The profile fields a resume fills. Lists it does not have are left out, so what is
 * already saved on a profile stays. Skills merge with the ones read from the answers. */
export function resumeProfileFields(resume: DraftResume | null | undefined, readSkills: string[]) {
  const kept = hasResume(resume) ? resume : null;
  const skills = mergeSkills(kept?.skills, readSkills);
  const list = <T>(values: T[] | undefined) => (values?.length ? values : undefined);
  return {
    skills: skills.length ? skills : undefined,
    work_history: list(kept?.work_history),
    education: list(kept?.education),
    projects: list(kept?.projects),
    certificates: list(kept?.certificates),
    languages: list(kept?.languages),
  };
}

const yearOf = (text: string | null | undefined) => text?.match(/\b(19|20)\d{2}\b/)?.[0] ?? "";

/** "2019 to 2022", "2022 to now", or nothing when the start is unknown. */
export function yearsText(start: string | null | undefined, end: string | null | undefined) {
  const from = yearOf(start);
  if (!from) return "";
  const to = yearOf(end);
  if (to) return to === from ? from : `${from} to ${to}`;
  return /present|current|now/i.test(end ?? "") || !end ? `${from} to now` : from;
}

export interface Story {
  jobs: { title: string; where: string }[];
  skills: string[];
  project: string;
  degree: string;
  counts: string;
}

const MAX_STORY_SKILLS = 6;

/** "2 jobs, 6 skills read: Python, Kafka, Redis and 3 more." */
export function resumeReadLine(resume: DraftResume): string {
  const skills = mergeSkills(resume.skills);
  const shown = skills.slice(0, 3);
  const rest = skills.length - shown.length;
  const named = shown.length
    ? `: ${rest > 0 ? `${shown.join(", ")} and ${rest} more` : shown.join(", ")}`
    : "";
  const counts = resumeCounts(resume);
  return counts ? `${counts} read${named}.` : "Your resume is read.";
}

/** What step 1 shows of a resume: jobs oldest first, a few skills, one project, one degree. */
export function storyOf(resume: DraftResume): Story {
  const jobs = jobsOldestFirst(resume.work_history ?? [])
    .map((job) => {
      const title = job.title?.trim() || job.company?.trim() || "";
      const company = job.title?.trim() ? (job.company?.trim() ?? "") : "";
      const years = yearsText(job.start_date, job.end_date);
      return { title, where: [company, years].filter(Boolean).join(", ") };
    })
    .filter((job) => job.title);
  const skills = mergeSkills(resume.skills);
  const project = resume.projects?.find((p) => p.name?.trim() || p.description?.trim());
  const school = resume.education?.find((e) => e.degree?.trim() || e.institution?.trim());
  const jobCount = resume.work_history?.length ?? 0;
  return {
    jobs,
    skills: skills.slice(0, MAX_STORY_SKILLS),
    project: project
      ? (project.name?.trim() || project.description?.trim() || "").replace(/[.\s]+$/, "")
      : "",
    degree: school
      ? [school.degree?.trim(), school.field?.trim()].filter(Boolean).join(" in ") ||
        school.institution?.trim() ||
        ""
      : "",
    counts: [
      `${jobCount} ${jobCount === 1 ? "job" : "jobs"}`,
      `${skills.length} ${skills.length === 1 ? "skill" : "skills"}`,
    ].join(", "),
  };
}
