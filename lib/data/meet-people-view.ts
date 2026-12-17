/** What a meet people search looks like on screen, worked out from the run
 * alone. Pure, so each state can be tested from a fixture. */

import type {
  FitCheck,
  MeetGoalPeople,
  MeetPeopleRun,
  MeetPerson,
  MeetSearchGroup,
} from "@/lib/api-client/meet-people";
import type { LiveStep } from "@/components/composed/progress/LiveSteps";

export type MeetView = "none" | "running" | "failed" | "needs_detail" | "too_few" | "ready";

/** Fewer than this after the widest round is shown as "too few". */
export const FEW = 3;
export const TOP = 5;

export const RUNNING_INTRO = "This usually takes one to two minutes. You can leave this page.";
export const STILL_CHECKING = "Still checking fit and emails";
export const NO_NEW_PEOPLE = "No new people this time";
export const NO_WAY_IN = "No way in found yet";

export const STEP_LABELS = [
  "Planning",
  "Searching",
  "Reading team pages",
  "Checking fit",
  "Finding emails",
  "Done",
] as const;

const SEARCHING = 1;

// The API's graph nodes, by the step they belong to. send_brief and wait
// repeat when the search widens.
const STEP_OF: Record<string, number> = {
  send_brief: 0,
  wait: SEARCHING,
  team_pages: 2,
  merge_and_gate: 3,
  score: 3,
  find_emails: 4,
  save: 5,
};

export const isRunning = (run: MeetPeopleRun | null): boolean =>
  run?.status === "pending" || run?.status === "running";

export function viewOf(run: MeetPeopleRun | null): MeetView {
  if (!run) return "none";
  if (isRunning(run)) return "running";
  if (run.status === "failed") return "failed";
  if (run.needs_detail) return "needs_detail";
  return (run.people ?? []).length < FEW ? "too_few" : "ready";
}

/** The note the API adds when no email finder is connected. */
export const needsAccounts = (run: MeetPeopleRun | null): boolean =>
  (run?.notes ?? []).some((n) => n.startsWith("Connect Hunter or Apollo"));

/** Notes worth showing: the accounts note has its own block. */
export const shownNotes = (run: MeetPeopleRun | null): string[] =>
  (run?.notes ?? []).filter((n) => !n.startsWith("Connect Hunter or Apollo"));

/** The API's steps so far. Under Searching, each of sourcing's own stages
 * with what it found ("Reading pages", "7 people named"). */
export function progressSteps(run: MeetPeopleRun | null): LiveStep[] {
  if (!run) return [];
  const done = run.status === "completed";
  const failed = run.status === "failed";
  const at = done ? STEP_LABELS.length - 1 : (STEP_OF[run.step ?? ""] ?? 0);
  const steps: LiveStep[] = STEP_LABELS.slice(0, at + 1).map((label, i) => ({
    label,
    detail: null,
    state: i < at || done ? "done" : failed ? "failed" : "running",
  }));
  if (at < SEARCHING) return steps;
  const sourcing: LiveStep[] = (run.progress ?? []).map((step) => ({
    label: step.label,
    detail: step.detail ?? null,
    state: step.state === "done" || at > SEARCHING || done ? "done" : failed ? "failed" : "running",
  }));
  return [...steps.slice(0, SEARCHING + 1), ...sourcing, ...steps.slice(SEARCHING + 1)];
}

export const topPeople = (run: MeetPeopleRun | null, n = TOP): MeetPerson[] =>
  (run?.people ?? []).slice(0, n);

/** Found while the run goes on: shown before fit and emails are known. */
export const foundSoFar = (run: MeetPeopleRun | null): MeetPerson[] =>
  isRunning(run) ? (run?.people ?? []) : [];

/** Finished, and everyone it found was already in the goal. */
export const noNewPeople = (run: MeetPeopleRun | null): boolean =>
  Boolean(run && run.status === "completed" && run.no_new_people);

/** The line for a search that found few people, never "We found 0 people". */
export function fewTitle(run: MeetPeopleRun): string {
  const count = (run.people ?? []).length;
  if (noNewPeople(run) || count === 0) return NO_NEW_PEOPLE;
  return `We found ${count} ${count === 1 ? "person" : "people"}.`;
}

export type WayIn =
  | { kind: "email"; value: string; status: string }
  | { kind: "profile"; url: string; label: string }
  | { kind: "none" };

const PROFILE_LABELS: [string, string][] = [
  ["linkedin", "LinkedIn"],
  ["github", "GitHub"],
  ["website", "Website"],
];

/** How to reach them: their email, else a profile link, else nothing yet. A
 * website link is named by its host: "Profile on adplist.org". */
export function wayIn(person: MeetPerson): WayIn {
  if (person.email)
    return { kind: "email", value: person.email, status: person.email_status ?? "unknown" };
  for (const [key, label] of PROFILE_LABELS) {
    const url = person.links?.[key];
    if (url)
      return {
        kind: "profile",
        url,
        label: key === "website" ? `Profile on ${hostOf(url)}` : label,
      };
  }
  return { kind: "none" };
}

export type FitResult = FitCheck["result"];

export const FIT_RESULT_LABEL: Record<FitResult, string> = {
  match: "Matches",
  partial: "Partly matches",
  unknown: "Not known",
  no: "Does not match",
};

const CRITERION_LABEL: Record<FitCheck["criterion"], string> = {
  role: "Role",
  field: "Field",
  place: "Place",
};

export interface FitRow {
  criterion: string;
  result: FitResult;
  evidence: string;
  points: number;
}

/** The checks behind a fit, one row each, in the API's order. */
export const fitRows = (person: MeetPerson): FitRow[] =>
  (person.fit_breakdown ?? []).map((check) => ({
    criterion: CRITERION_LABEL[check.criterion],
    result: check.result,
    evidence: check.evidence,
    points: check.points,
  }));

/** The page the fit was judged from. */
export const fitSource = (person: MeetPerson): string | null => {
  const url = person.sources?.[0]?.url;
  return url ? hostOf(url) : null;
};

/** How an earlier search is named: its words and its day. */
export function groupTitle(group: MeetSearchGroup): string {
  const who = group.intent?.who || "An earlier search";
  const where = group.intent?.where?.length ? `, ${group.intent.where.join(", ")}` : "";
  const day = seenOn(group.started_at);
  return `${who}${where}${day ? ` · ${day}` : ""}`;
}

/** Everyone in the goal, in any group. */
export const allGoalPeople = (people: MeetGoalPeople): MeetPerson[] => [
  ...(people.in_progress ?? []),
  ...(people.current?.people ?? []),
  ...(people.earlier ?? []).flatMap((group) => group.people ?? []),
];

export const EMAIL_STATUS_LABEL: Record<string, string> = {
  published: "Published by them",
  verified: "Verified",
  accept_all: "Not checkable",
  unverified: "Not verified",
  unknown: "Not checked",
  guessed: "Guessed",
  bounced: "Bounced",
};

export function seenOn(seenAt: string | null | undefined): string | null {
  if (!seenAt) return null;
  const date = new Date(seenAt);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export interface MeetIntent {
  who: string;
  why?: string;
  where?: string[];
  leave_out?: string[];
}

const PLACE_WORDS = /\b(where|city|cities|country|countries|place|region|area|located|based)\b/i;
const MAX_WHO = 200;

/** The goal after the user answers a widen prompt: a place goes into `where`,
 * anything else narrows or widens `who`. */
export function widenIntent(intent: MeetIntent, prompt: string, answer: string): MeetIntent {
  const value = answer.trim();
  if (!value) return intent;
  if (PLACE_WORDS.test(prompt)) {
    const where = [...(intent.where ?? [])];
    if (!where.some((w) => w.toLowerCase() === value.toLowerCase())) where.push(value);
    return { ...intent, where: where.slice(0, 5) };
  }
  return { ...intent, who: `${intent.who} (${value})`.slice(0, MAX_WHO) };
}

/** A clearer "who" for a search that needed more detail. */
export function detailIntent(intent: MeetIntent, who: string): MeetIntent {
  const value = who.trim();
  return value ? { ...intent, who: value.slice(0, MAX_WHO) } : intent;
}

/** Somewhere else to look, in place of where the goal looked. */
export function placeIntent(intent: MeetIntent, where: string): MeetIntent {
  const value = where.trim();
  return value ? { ...intent, where: [value.slice(0, MAX_WHO)] } : intent;
}

export function intentFrom(raw: Record<string, unknown> | undefined): MeetIntent {
  const list = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  return {
    who: typeof raw?.who === "string" ? raw.who : "",
    why: typeof raw?.why === "string" ? raw.why : "",
    where: list(raw?.where),
    leave_out: list(raw?.leave_out),
  };
}
