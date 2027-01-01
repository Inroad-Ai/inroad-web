/** The one-line summary and the effects shown beside each setup screen. */

import type { PrefillRow } from "@/lib/api-client/pending-paths";
import type { RegionOption, WorkPreferenceOption } from "@/lib/onboarding";

import { regionLabel, workLabel } from "./job";

export interface Effect {
  label: string;
  text: string;
  /** True when an answer already shapes this line. */
  on: boolean;
}

export interface ScreenSummary {
  line: string;
  effects: Effect[];
}

/** "a", "a and b", "a, b and c". */
export function joinList(items: readonly string[], last = "and"): string {
  const parts = items.map((item) => item.trim()).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";
  return `${parts.slice(0, -1).join(", ")} ${last} ${parts[parts.length - 1]}`;
}

/** Up to three places by name, then how many more. */
export function placesText(names: readonly string[]): string {
  if (names.length > 3) return `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`;
  return joinList(names, "or");
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** `known` is the pipeline picked on the home page, by name: the goal is then not asked. */
export function wordsSummary(input: {
  about: string;
  goal: string;
  known?: string | null;
}): ScreenSummary {
  const about = input.about.trim();
  const goal = input.goal.trim();
  if (input.known) {
    return {
      line: `${input.known} comes next`,
      effects: [
        {
          label: "About you",
          text: about ? "Kept and used to fill the next screen" : "Write one line about you",
          on: Boolean(about),
        },
        { label: "Your pipeline", text: `${input.known}, picked on the home page`, on: true },
      ],
    };
  }
  return {
    line: "Your answers pick the pipeline",
    effects: [
      {
        label: "About you",
        text: about ? "Kept and used to suggest what to do first" : "Write one line about you",
        on: Boolean(about),
      },
      {
        label: "Your goal",
        text: goal ? "Used to pick the pipeline we suggest" : "Decides which pipeline we suggest",
        on: Boolean(goal),
      },
    ],
  };
}

export interface JobAnswers {
  titles: string[];
  work: WorkPreferenceOption[];
  home: string;
  regions: RegionOption[];
  hasResume: boolean;
}

const nearHome = (work: readonly WorkPreferenceOption[]) =>
  work.includes("hybrid") || work.includes("onsite");

export function jobWhere(answers: Pick<JobAnswers, "work" | "home" | "regions">): string {
  const home = answers.home.trim() || "your city";
  const near = [
    ...(answers.work.includes("remote") ? ["remote"] : []),
    ...(nearHome(answers.work) ? [`in ${home}`] : []),
  ].join(" or ");
  if (!answers.work.includes("relocation")) return near;
  if (answers.regions.length) {
    const moving = `moving to ${joinList(answers.regions.map(regionLabel), "or")}`;
    return near ? `${near} or ${moving}` : moving;
  }
  return near ? `${near}, open to moving` : "open to moving";
}

export function jobSummary(answers: JobAnswers): ScreenSummary {
  const titles = joinList(answers.titles);
  const where = jobWhere(answers);
  const moving = answers.work.includes("relocation");
  const home = answers.home.trim() || "your city";
  return {
    line: titles
      ? `${titles} jobs${where ? `, ${where}` : ""}`
      : "Pick a job title to start the search",
    effects: [
      {
        label: "Title",
        text: titles ? `We search ${titles}` : "Pick at least one title",
        on: Boolean(titles),
      },
      {
        label: "Way of working",
        text: answers.work.length
          ? `Jobs that are ${joinList(
              answers.work.map((w) => workLabel(w).toLowerCase()),
              "or",
            )}`
          : "Any way of working",
        on: answers.work.length > 0,
      },
      {
        label: "Home",
        text: nearHome(answers.work)
          ? `On-site and hybrid near ${home}`
          : "Used for on-site and hybrid jobs",
        on: nearHome(answers.work),
      },
      {
        label: "Moving",
        text: moving
          ? answers.regions.length
            ? `Also searching ${joinList(answers.regions.map(regionLabel))}`
            : "Choose where you would move"
          : "Only where you are",
        on: moving && answers.regions.length > 0,
      },
      {
        label: "Resume",
        text: answers.hasResume
          ? "Skills and past jobs shape search and fit"
          : "Without it we search on the title alone",
        on: answers.hasResume,
      },
    ],
  };
}

export interface MeetAnswers {
  who: string;
  why: string;
  places: string[];
  hasResume: boolean;
}

export function meetSummary(answers: MeetAnswers): ScreenSummary {
  const who = answers.who.trim();
  const why = answers.why.trim();
  const places = placesText(answers.places);
  const line = who
    ? `${who}${places ? ` in ${places}` : ", anywhere"}${why ? `, to ${lowerFirst(why)}` : ""}`
    : "Say who you want to meet";
  return {
    line,
    effects: [
      {
        label: "Who",
        text: who ? `We search for ${who}` : "Say who, and we suggest the rest",
        on: Boolean(who),
      },
      {
        label: "Why",
        text: why
          ? `Each person is checked for: ${lowerFirst(why)}`
          : "Without it we rank on role and field only",
        on: Boolean(why),
      },
      {
        label: "Where",
        text: places ? `People in ${places} rank higher` : "Anywhere",
        on: Boolean(places),
      },
      {
        label: "Resume",
        text: answers.hasResume
          ? "Shared employers and schools are pointed out"
          : "Optional: finds what you share",
        on: answers.hasResume,
      },
    ],
  };
}

export interface CustomerAnswers {
  website: string;
  oneLiner: string;
  buyers: string[];
  places: string[];
}

export function customersSummary(answers: CustomerAnswers): ScreenSummary {
  const site = answers.website.trim();
  const buyers = answers.buyers.map((b) => b.trim()).filter(Boolean);
  const places = placesText(answers.places);
  const who = !site && buyers.length ? joinList(buyers) : "Companies that need it";
  return {
    line: `${who}${places ? ` in ${places}` : ", anywhere"}`,
    effects: [
      {
        label: "Product",
        text: site ? `We read ${site}` : answers.oneLiner.trim() || "Your website or one sentence",
        on: Boolean(site || answers.oneLiner.trim()),
      },
      {
        label: "Buyers",
        text: site
          ? "Suggested from your website"
          : buyers.length
            ? `We search for ${joinList(buyers.map((b) => b.toLowerCase()))}`
            : "Kinds of company to search",
        on: Boolean(site || buyers.length),
      },
      {
        label: "Where",
        text: places ? `We look in ${places} first` : "Anywhere",
        on: Boolean(places),
      },
    ],
  };
}

export function exploreSummary(industry: string): ScreenSummary {
  const name = industry.trim();
  return {
    line: name
      ? `Companies, people and changes in ${name}`
      : "Pick an industry to see what you get",
    effects: [
      {
        label: "Companies",
        text: name ? `The companies in ${name}` : "Listed once you pick",
        on: Boolean(name),
      },
      {
        label: "People",
        text: name ? `Who works in ${name}` : "Who works in the industry",
        on: Boolean(name),
      },
      {
        label: "Changes",
        text: name ? `What is moving in ${name}` : "What is moving",
        on: Boolean(name),
      },
    ],
  };
}

/** The lookup's sources, by the key and the name the API gives each one. */
const SOURCES: { key: string; name: string; label: string; short: string }[] = [
  { key: "google", name: "Your Google account", label: "Your Google account", short: "Google" },
  {
    key: "company_site",
    name: "Your company's website",
    label: "Your company website",
    short: "Company site",
  },
  { key: "github", name: "Your GitHub profile", label: "GitHub", short: "GitHub" },
  { key: "gravatar", name: "Your Gravatar profile", label: "Gravatar", short: "Gravatar" },
  { key: "personal_site", name: "Your website", label: "Your own website", short: "Your site" },
];

/** The panel label for a lookup source key, such as "GitHub" for "github". */
export const sourceLabel = (key: string): string =>
  SOURCES.find((source) => source.key === key)?.label ?? key;

/** Facts a resume linked from a portfolio gave. The panel lists the resume on its own line. */
const RESUME_SOURCE = "Your resume";

const LINK_KEYS: readonly string[] = ["linkedin", "github", "website", "youtube", "x", "threads"];

const FACT_WORDS: Partial<Record<string, string>> = {
  name: "your name",
  company: "where you work",
  role: "your role",
  location: "location",
  about: "a short bio",
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Location and 2 links": what one source returned, in words. */
export function describeKeys(keys: readonly string[]): string {
  const facts = keys.flatMap((key) => (FACT_WORDS[key] ? [FACT_WORDS[key]] : []));
  const links = keys.filter((key) => LINK_KEYS.includes(key)).length;
  const parts = [...facts, ...(links ? [links === 1 ? "1 link" : `${links} links`] : [])];
  return capital(joinList(parts));
}

/** The chip under a fact saying where it came from. */
export function rowSourceLabel(row: Pick<PrefillRow, "source" | "source_name">): string {
  if (row.source === "told") return "You told us";
  if (row.source_name === RESUME_SOURCE) return "Your resume";
  const known = SOURCES.find((source) => source.name === row.source_name);
  if (known) return known.short;
  return row.source === "connected" ? "Connected account" : "Public page";
}

/** "your GitHub profile", for "Filled from ...". Null when the person typed it. */
export function filledFrom(row: Pick<PrefillRow, "source" | "source_name"> | undefined) {
  if (!row || row.source === "told" || !row.source_name) return null;
  return lowerFirst(row.source_name);
}

export interface ResumeShape {
  skills?: string[];
  work_history?: unknown[];
  education?: unknown[];
  projects?: unknown[];
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "2 jobs, 6 skills, 1 project". Empty parts are left out. */
export function resumeCounts(resume: ResumeShape): string {
  const jobs = resume.work_history?.length ?? 0;
  const skills = resume.skills?.length ?? 0;
  const projects = resume.projects?.length ?? 0;
  return [
    jobs ? count(jobs, "job", "jobs") : "",
    skills ? count(skills, "skill", "skills") : "",
    projects ? count(projects, "project", "projects") : "",
  ]
    .filter(Boolean)
    .join(", ");
}

export const hasResumeData = (resume: ResumeShape | null | undefined): boolean =>
  Boolean(
    resume &&
    ((resume.skills?.length ?? 0) > 0 ||
      (resume.work_history?.length ?? 0) > 0 ||
      (resume.education?.length ?? 0) > 0 ||
      (resume.projects?.length ?? 0) > 0),
  );

export interface Looked {
  label: string;
  found: string;
}

/** "Where we looked": each source that returned something, and what. */
export function lookedSources(
  rows: readonly Pick<PrefillRow, "key" | "value" | "source" | "source_name">[],
  resume: ResumeShape | null | undefined,
): Looked[] {
  const out: Looked[] = [];
  for (const source of SOURCES) {
    const keys = rows
      .filter((row) => row.source !== "told" && row.source_name === source.name && row.value)
      .map((row) => row.key);
    if (keys.length) out.push({ label: source.label, found: describeKeys(keys) });
  }
  if (resume && hasResumeData(resume)) {
    out.push({ label: "Your resume", found: resumeCounts(resume) });
  }
  return out;
}

/** The phone bar's line for step 1. */
export function lookedLine(looked: readonly Looked[]): string {
  const resume = looked.some((item) => item.label === "Your resume");
  const places = looked.length - (resume ? 1 : 0);
  const publicText = places === 1 ? "1 public place" : `${places} public places`;
  if (places && resume) return `${publicText} and your resume`;
  if (places) return publicText;
  if (resume) return "Your resume";
  return "Nothing public turned up";
}
