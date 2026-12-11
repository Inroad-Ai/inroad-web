import { ALL_COMPANIES } from "./fixtures";
import { HIRING_TEXT, type Company, type Role } from "./types";

/** Keys for the job seeker journey, all per user. */
export const JS_KEYS = {
  stages: "js:stages",
  saved: "js:saved",
  skipped: "js:skipped",
  ratings: "js:ratings",
  newRoles: "js:newRoles",
  refreshed: "js:refreshed",
  emails: "js:emails",
  incorrect: "js:incorrect",
} as const;

export const STAGES = ["Researched", "Contacted", "Responded", "Interviewing", "Closed"] as const;
export type Stage = (typeof STAGES)[number];

export type Outcome = "Offer" | "Not moving forward";

export interface StageEntry {
  stage: Stage;
  /** Epoch ms when the company moved to this stage. */
  since: number;
  outcome?: Outcome;
}
export type StageMap = Record<string, StageEntry>;

export interface NewRole {
  companyId: string;
  role: Role;
}

const DAY = 86_400_000;

/** What a job seeker sees before they change anything. */
export const STAGE_SEED: StageMap = {
  "northwind-labs": { stage: "Researched", since: Date.now() - 3 * DAY },
  ledgerline: { stage: "Researched", since: Date.now() - 5 * DAY },
  "vellum-systems": { stage: "Researched", since: Date.now() - 9 * DAY },
};
export const SAVED_SEED: string[] = ["northwind-labs", "ledgerline"];

export function moveStage(map: StageMap, id: string, stage: Stage, outcome?: Outcome): StageMap {
  return { ...map, [id]: { stage, since: Date.now(), ...(outcome ? { outcome } : {}) } };
}

export function removeStage(map: StageMap, id: string): StageMap {
  const next = { ...map };
  delete next[id];
  return next;
}

export function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function daysSince(ms: number, now = Date.now()): number {
  return Math.max(0, Math.floor((now - ms) / DAY));
}

/** One status line for a card: what happened and when. */
export function stageLine(entry: StageEntry, now = Date.now()): string {
  const d = daysSince(entry.since, now);
  const when = d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
  switch (entry.stage) {
    case "Researched":
      return `Researched ${when}. No message yet.`;
    case "Contacted":
      return `Outreach sent ${when}. No reply yet.`;
    case "Responded":
      return `They replied ${when}.`;
    case "Interviewing":
      return `Interviewing since ${when}.`;
    case "Closed":
      return `${entry.outcome ?? "Closed"} ${when}.`;
  }
}

/** All roles for a company, including ones the mock panel added. */
export function rolesFor(company: Company, extra: NewRole[]): Role[] {
  const added = extra.filter((n) => n.companyId === company.id).map((n) => n.role);
  return [...added, ...company.roles];
}

/** Roles over 90 days old are not recommended. */
export const isStale = (role: Role) => role.postedDaysAgo > 90;

/** The only hiring wording allowed. A verified opening names the role. */
export function hiringLabel(company: Company, roles: Role[] = company.roles): string {
  const { level } = company.hiring;
  if (level === "verified") {
    const open = roles.find((r) => !isStale(r) && r.evidenceKind !== "post");
    return open ? `Hiring for ${open.title}` : "Hiring";
  }
  return HIRING_TEXT[level];
}

export function dataQuality(company: Company): {
  verified: number;
  total: number;
  oldest: number;
  summary: string;
} {
  const total = company.facts.length;
  const verified = company.facts.filter(
    (f) => f.source === "verified" || f.confidence === "High",
  ).length;
  const oldest = Math.max(0, ...company.facts.map((f) => f.readDaysAgo ?? 0));
  return {
    verified,
    total,
    oldest,
    summary: `${verified} of ${total} facts have High confidence. The oldest was read ${oldest} days ago.`,
  };
}

/** Days since the newest source was read, shown as "Researched". */
export function researchedDaysAgo(company: Company, refreshed: boolean): number {
  if (refreshed) return 0;
  return company.sources.length ? Math.min(...company.sources.map((s) => s.readDaysAgo)) : 0;
}

export type SortKey = "fit" | "name" | "fresh";

export function sortCompanies(list: Company[], key: SortKey): Company[] {
  const copy = [...list];
  if (key === "name") return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (key === "fresh") {
    return copy.sort((a, b) => researchedDaysAgo(a, false) - researchedDaysAgo(b, false));
  }
  return copy.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

/** A mock email lookup result. Always Likely: a real lookup would verify it. */
export function mockEmail(name: string, domain: string) {
  const [first, ...rest] = name.replace(/\./g, "").toLowerCase().split(" ");
  const last = rest.join("") || "x";
  return {
    address: `${first}.${last}@${domain}`,
    trust: "Likely" as const,
    provider: "Hunter",
    readDaysAgo: 0,
  };
}

export const companyDomain = (id?: string) =>
  ALL_COMPANIES.find((c) => c.id === id)?.domain ?? "example.test";
