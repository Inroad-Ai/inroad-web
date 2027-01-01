/** What a meet people search looks like on screen, worked out from the run
 * alone. Pure, so each state can be tested from a fixture. */

import type {
  Conversation,
  FitCheck,
  MeetGoalPeople,
  MeetPeopleRun,
  MeetPerson,
  MeetPreviewPerson,
  MeetSearchGroup,
} from "@/lib/api-client/meet-people";
import type { LiveStep } from "@/components/composed/progress/LiveSteps";

import { isNothing } from "./meet-message";

export type MeetView =
  "none" | "running" | "failed" | "stopped" | "needs_detail" | "too_few" | "ready";

/** Fewer than this after the widest round is shown as "too few". */
export const FEW = 3;
export const TOP = 5;

export const RUNNING_INTRO = "This usually takes one to two minutes. You can leave this page.";
export const STILL_CHECKING = "Still checking fit and emails";
export const NO_NEW_PEOPLE = "No new people this time";
export const NOBODY_FOUND = "We did not find anyone this time.";
export const NO_WAY_IN = "No way in found yet";
export const NO_FIT_DETAILS =
  "This score has no breakdown saved. Search again and each score will come with its reasons.";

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
  refine: 4,
  save: 5,
};

export const isRunning = (run: MeetPeopleRun | null): boolean =>
  run?.status === "pending" || run?.status === "running";

export interface StreamedRun {
  run: MeetPeopleRun;
  /** The read that was on screen when this arrived. */
  over: MeetPeopleRun | null;
}

/** What arrived last: the stream's run until a newer read replaces the one it arrived
 * over, so nothing older shows while the read after the stream is on its way. */
export const newestRun = (
  read: MeetPeopleRun | null,
  streamed: StreamedRun | null,
): MeetPeopleRun | null => (streamed && streamed.over === read ? streamed.run : read);

export function viewOf(run: MeetPeopleRun | null): MeetView {
  if (!run) return "none";
  if (isRunning(run)) return "running";
  if (run.status === "failed") return "failed";
  if (run.stop) return "stopped";
  if (run.needs_detail) return "needs_detail";
  return (run.people ?? []).length < FEW ? "too_few" : "ready";
}

/** The note the API adds when no email finder is connected. */
export const needsAccounts = (run: MeetPeopleRun | null): boolean =>
  (run?.notes ?? []).some((n) => n.startsWith("Connect Hunter or Apollo"));

/** Notes worth showing: the accounts note has its own block, and the count
 * note repeats the status strip above the list. */
export const shownNotes = (run: MeetPeopleRun | null): string[] =>
  (run?.notes ?? []).filter(
    (n) => !n.startsWith("Connect Hunter or Apollo") && !/^We found \d+ /.test(n),
  );

/** Which of STEP_LABELS the search is at. */
export const stepAt = (run: MeetPeopleRun): number =>
  run.status === "completed" ? STEP_LABELS.length - 1 : (STEP_OF[run.step ?? ""] ?? 0);

/** The API's steps so far. Under Searching, each of sourcing's own stages
 * with what it found ("Reading pages", "7 people named"). */
export function progressSteps(run: MeetPeopleRun | null): LiveStep[] {
  if (!run) return [];
  const done = run.status === "completed";
  const failed = run.status === "failed";
  const at = stepAt(run);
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

/** Saved people to show under "Found so far". The people list holds early finds too, so only a
 * scored entry there takes someone out. */
export function arrivingPeople(run: MeetPeopleRun | null, listed: MeetPerson[]): MeetPerson[] {
  const scored = new Set(listed.filter((person) => person.fit != null).map((person) => person.id));
  return foundSoFar(run).filter((person) => !scored.has(person.id));
}

/** People a running search has named that are not in a list yet, each name
 * once. They are replaced by the saved list when the search ends. */
export function previewPeople(
  run: MeetPeopleRun | null,
  listed: MeetPerson[],
): MeetPreviewPerson[] {
  if (!isRunning(run)) return [];
  const taken = new Set(listed.map((person) => person.name.trim().toLowerCase()));
  return (run?.preview ?? []).filter((person) => !taken.has(person.name.trim().toLowerCase()));
}

/** The saved list beside a search. While it runs, people it has not scored yet are left to
 * the live list. When it has just ended, its people count before the list is read again,
 * so the page never says "nobody" in between. */
export function settledPeople(run: MeetPeopleRun | null, listed: MeetPerson[]): MeetPerson[] {
  if (!run) return listed;
  const found = run.people ?? [];
  if (isRunning(run)) {
    const live = new Set(found.map((person) => person.id));
    return listed.filter((person) => person.fit != null || !live.has(person.id));
  }
  const known = new Set(listed.map((person) => person.id));
  const missing = found.filter((person) => !known.has(person.id));
  return missing.length ? [...listed, ...missing] : listed;
}

/** Someone a running search shows, from the first name to the final score. */
export interface LivePerson {
  name: string;
  /** Null until they are saved, so there is no page to open yet. */
  id: string | null;
  line: string;
  sourceUrl: string | null;
  fit: number | null;
  shared: string | null;
  openToTalk: boolean;
  /** The full check is done. Before it, the score is a first guess. */
  checked: boolean;
}

/** One list for a running search, best first. A name found early and saved later
 * stays one row; once the full check is done, only those it kept are left. */
export function livePeople(run: MeetPeopleRun | null): LivePerson[] {
  if (!run || !isRunning(run)) return [];
  const nameOf = (person: { name: string }) => person.name.trim().toLowerCase();
  const saved = new Map((run.people ?? []).map((person) => [nameOf(person), person]));
  const preview = run.preview ?? [];
  const early = preview.map((person): LivePerson => ({
    name: person.name,
    id: saved.get(nameOf(person))?.id ?? null,
    line: [person.title, person.org].filter(Boolean).join(", "),
    sourceUrl: person.source_url ?? null,
    fit: person.fit ?? null,
    shared: person.shared ?? null,
    openToTalk: Boolean(person.open_to_talk),
    checked: Boolean(person.checked),
  }));
  if (early.some((person) => person.checked)) return early;
  const named = new Set(preview.map(nameOf));
  const others = [...saved.entries()].flatMap(([name, person]): LivePerson[] =>
    named.has(name)
      ? []
      : [
          {
            name: person.name,
            id: person.id,
            line: [person.title, person.org].filter(Boolean).join(", "),
            sourceUrl: person.sources?.[0]?.url ?? null,
            fit: person.fit ?? null,
            shared: person.common_ground?.[0]?.text ?? null,
            openToTalk: Boolean(person.open_to_talk),
            checked: person.fit != null,
          },
        ],
  );
  return [...early, ...others];
}

/** Everyone this search has found so far, saved or only named, each once. */
export function foundByRun(run: MeetPeopleRun | null): { name: string; line: string }[] {
  const seen = new Set<string>();
  return [...(run?.people ?? []), ...(run?.preview ?? [])].flatMap((person) => {
    const name = person.name.trim().toLowerCase();
    if (seen.has(name)) return [];
    seen.add(name);
    return [{ name: person.name, line: [person.title, person.org].filter(Boolean).join(" at ") }];
  });
}

/** Finished, and everyone it found was already in the goal. */
export const noNewPeople = (run: MeetPeopleRun | null): boolean =>
  Boolean(run && run.status === "completed" && run.no_new_people);

/** The line for a search that found few people, never "We found 0 people". */
export function fewTitle(run: MeetPeopleRun, total = 0): string {
  const count = (run.people ?? []).length;
  if (noNewPeople(run)) return NO_NEW_PEOPLE;
  if (count === 0) return NOBODY_FOUND;
  const found = `${count} ${count === 1 ? "person" : "people"}`;
  return total > count ? `Your last search found ${found}.` : `We found ${found}.`;
}

export type WayIn =
  | { kind: "email"; value: string; status: string; provider: string | null }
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
    return {
      kind: "email",
      value: person.email,
      status: person.email_status ?? "unknown",
      provider: person.email_provider ?? null,
    };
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
  subject: "Reason",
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
    criterion: CRITERION_LABEL[check.criterion] ?? check.criterion,
    result: check.result,
    // "not stated" means nothing was found, so it is not shown.
    evidence: isNothing(check.evidence) ? "" : check.evidence,
    points: check.points,
  }));

export interface FitSummary {
  text: string;
  band: FitBand;
}

/** One sentence on why the fit is what it is. The words come from the API's own
 * score, because its checks do not weigh the same. */
export function fitSummary(person: MeetPerson): FitSummary | null {
  const checks = person.fit_breakdown ?? [];
  const band = fitBand(person.fit);
  if (!checks.length || !band) return null;
  const count = (result: FitResult) => checks.filter((check) => check.result === result).length;
  const matches = count("match");
  const partials = count("partial");
  const misses = count("no");
  const unknowns = count("unknown");
  const signals = checks.length === 1 ? "signal" : "signals";
  const parts = [
    matches
      ? `${matches} of ${checks.length} ${signals} ${matches === 1 ? "matches" : "match"}`
      : `0 of ${checks.length} ${signals} fully match`,
  ];
  if (partials) parts.push(`${partials} partly ${partials === 1 ? "matches" : "match"}`);
  if (misses) parts.push(`${misses} ${misses === 1 ? "does" : "do"} not match`);
  if (unknowns) parts.push(`${unknowns} ${unknowns === 1 ? "is" : "are"} not known yet`);
  return { text: `${FIT_BAND_LABEL[band]}: ${parts.join(", ")}.`, band };
}

/** The API only ever adds points, so a check that failed reads "0 pts". */
export const fitPointsLabel = (points: number): string =>
  points > 0 ? `+${points} pts` : `${points} pts`;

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

const QUOTE_BEFORE = 60;
const QUOTE_AFTER = 160;
const QUOTE_MIN = 20;

/** A source quote as plain words: page markup removed, and cut to the part
 * around the name when the saved text is longer. Null when nothing readable
 * is left. */
export function cleanQuote(quote: string | null | undefined, name?: string): string | null {
  if (!quote) return null;
  const plain = quote
    .replace(/\[\s*!\[[^\]]*\]\([^)]*\)\s*\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^[\]\n]*)\]\(\s*[^)\s]*(?:\s+"[^"]*")?\s*\)/g, "$1")
    .replace(/(?:https?:\/\/|www\.)[^\s)\]]+/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/^[ \t]{0,3}#{1,6}[ \t]*/gm, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/[[\]]/g, " ")
    .replace(/^\s*[)\]]+\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length < QUOTE_MIN) return null;
  return aroundName(plain, name);
}

const LIST_BREAKS = /[\u2192\u00bb|\u2022\u00b7]/g;

/** Cuts a run of page text to the part about the person: it starts after the
 * last list break before the name (a card for someone else comes first on a
 * team grid) and, when long, ends a little after it. */
function aroundName(text: string, name?: string): string | null {
  let plain = text;
  const at0 = name ? plain.indexOf(name) : -1;
  if (at0 > 0) {
    const breaks = [...plain.slice(0, at0).matchAll(LIST_BREAKS)];
    const last = breaks.at(-1);
    if (last?.index !== undefined) plain = plain.slice(last.index + 1).trim();
  }
  if (plain.length < QUOTE_MIN) return null;
  const at = name ? plain.indexOf(name) : -1;
  if (at === -1 || plain.length <= QUOTE_BEFORE + QUOTE_AFTER + (name?.length ?? 0)) return plain;
  let start = Math.max(0, at - QUOTE_BEFORE);
  const space = plain.indexOf(" ", start);
  if (start > 0 && space !== -1 && space < at) start = space + 1;
  let end = Math.min(plain.length, at + name!.length + QUOTE_AFTER);
  if (end < plain.length)
    end = plain.lastIndexOf(" ", end) > at ? plain.lastIndexOf(" ", end) : end;
  return `${start > 0 ? "..." : ""}${plain.slice(start, end)}${end < plain.length ? "..." : ""}`;
}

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

export type FitBand = "strong" | "good" | "possible";

export const FIT_BAND_LABEL: Record<FitBand, string> = {
  strong: "Strong match",
  good: "Good match",
  possible: "Possible match",
};

const STRONG_FIT = 80;
const GOOD_FIT = 65;

/** The words for a fit number, so a score is never shown alone. */
export function fitBand(fit: number | null | undefined): FitBand | null {
  if (fit == null) return null;
  if (fit >= STRONG_FIT) return "strong";
  return fit >= GOOD_FIT ? "good" : "possible";
}

export type MeetStatus = "all" | "to_contact" | "waiting" | "talking" | "in_touch" | "not_relevant";
export type MeetSort = "fit" | "open" | "newest" | "name";
export type MeetSourceFilter = "all" | "web" | "github";

export interface MeetFilters {
  query: string;
  place: string;
  /** What their company does. */
  industry: string;
  /** The kind of something they have in common. */
  reason: string;
  fit: "all" | "strong" | "good";
  withEmail: boolean;
  onlyNew: boolean;
  openToTalk: boolean;
  source: MeetSourceFilter;
  status: MeetStatus;
  sort: MeetSort;
}

export const NO_FILTERS: MeetFilters = {
  query: "",
  place: "",
  industry: "",
  reason: "",
  fit: "all",
  withEmail: false,
  onlyNew: false,
  openToTalk: false,
  source: "all",
  status: "all",
  sort: "fit",
};

export const isNotRelevant = (person: MeetPerson): boolean => person.outcome === "wrong_person";
export const isInTouch = (person: MeetPerson): boolean =>
  person.stage === "contacted" || person.stage === "replied";

/** Where the person stands, worked out by the API. */
export const conversationOf = (person: MeetPerson): Conversation => person.conversation;

const hasReason = (person: MeetPerson): boolean => (person.common_ground?.length ?? 0) > 0;

/** Highest weighted rank first; people without one keep the fit order. People with no
 * reason to meet them go last, so a thin pick never tops "Best reason first". */
export const byRank = (a: MeetPerson, b: MeetPerson): number =>
  Number(hasReason(b)) - Number(hasReason(a)) ||
  (b.rank ?? -1) - (a.rank ?? -1) ||
  (b.fit ?? -1) - (a.fit ?? -1);

/** GitHub profiles and pages on the web are the two places people come from. */
export const sourceOf = (person: MeetPerson): "github" | "web" =>
  (person.found_by ?? []).includes("github") ? "github" : "web";

const searchable = (person: MeetPerson): string =>
  [person.name, person.title, person.org, person.place, person.industry, person.why]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

/** They answered, so there is a call to set up, hold or follow up. */
const isTalking = (person: MeetPerson): boolean =>
  ["answered", "call_booked", "met"].includes(person.conversation) || person.stage === "replied";

function matchesStatus(person: MeetPerson, status: MeetStatus): boolean {
  if (status === "not_relevant") return isNotRelevant(person);
  if (isNotRelevant(person)) return false;
  if (status === "in_touch") return isInTouch(person);
  if (status === "talking") return isTalking(person);
  const waiting = !isTalking(person) && (person.conversation === "sent" || isInTouch(person));
  if (status === "waiting") return waiting;
  return status === "to_contact" ? !waiting && !isTalking(person) : true;
}

/** How many people each tab holds. */
export function statusCounts(people: MeetPerson[]): Record<MeetStatus, number> {
  const count = (status: MeetStatus) =>
    people.filter((person) => matchesStatus(person, status)).length;
  return {
    all: count("all"),
    to_contact: count("to_contact"),
    waiting: count("waiting"),
    talking: count("talking"),
    in_touch: count("in_touch"),
    not_relevant: count("not_relevant"),
  };
}

/** "Berlin, Germany" and "Hamburg, Germany" are one place to filter by: Germany. */
const placeName = (place: string | null | undefined): string =>
  (place ?? "").split(",").at(-1)?.trim() ?? "";
const placeKey = (place: string | null | undefined): string => placeName(place).toLowerCase();

export function filterPeople(people: MeetPerson[], filters: MeetFilters): MeetPerson[] {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  return people.filter((person) => {
    if (!matchesStatus(person, filters.status)) return false;
    if (filters.fit !== "all") {
      const band = fitBand(person.fit);
      if (band !== "strong" && (filters.fit === "strong" || band !== "good")) return false;
    }
    if (filters.reason && !person.common_ground?.some((c) => c.kind === filters.reason)) {
      return false;
    }
    if (filters.withEmail && !person.email) return false;
    if (filters.onlyNew && !person.is_new) return false;
    if (filters.openToTalk && !person.open_to_talk) return false;
    if (filters.source !== "all" && sourceOf(person) !== filters.source) return false;
    if (filters.place && placeKey(person.place) !== placeKey(filters.place)) return false;
    if (filters.industry && person.industry !== filters.industry) return false;
    if (!words.length) return true;
    const text = searchable(person);
    return words.every((word) => text.includes(word));
  });
}

const newest = (person: MeetPerson): number =>
  Math.max(0, ...(person.sources ?? []).map((s) => Date.parse(s.seen_at ?? "") || 0));

export function sortPeople(people: MeetPerson[], sort: MeetSort): MeetPerson[] {
  const byName = (a: MeetPerson, b: MeetPerson) => a.name.localeCompare(b.name);
  const order: Record<MeetSort, (a: MeetPerson, b: MeetPerson) => number> = {
    fit: (a, b) => byRank(a, b) || byName(a, b),
    open: (a, b) =>
      Number(Boolean(b.open_to_talk)) - Number(Boolean(a.open_to_talk)) ||
      byRank(a, b) ||
      byName(a, b),
    newest: (a, b) => Number(b.is_new) - Number(a.is_new) || newest(b) - newest(a) || byName(a, b),
    name: byName,
  };
  return [...people].sort(order[sort]);
}

/** A list this long gets a box to find a name; shorter ones are read at a glance. */
export const FIND_BOX_MIN = 8;
const MAX_PLACES = 6;

export interface MeetFacets {
  strong: number;
  withEmail: number;
  fresh: number;
  openToTalk: number;
  web: number;
  github: number;
  places: { name: string; count: number }[];
}

/** What is in the list, counted for the filter chips. People turned down are not counted. */
export function facetsOf(people: MeetPerson[]): MeetFacets {
  const open = people.filter((person) => !isNotRelevant(person));
  const places = new Map<string, { name: string; count: number }>();
  for (const person of open) {
    const key = placeKey(person.place);
    if (!key) continue;
    const seen = places.get(key);
    if (seen) seen.count += 1;
    else places.set(key, { name: placeName(person.place), count: 1 });
  }
  return {
    strong: open.filter((person) => fitBand(person.fit) === "strong").length,
    withEmail: open.filter((person) => Boolean(person.email)).length,
    fresh: open.filter((person) => person.is_new).length,
    openToTalk: open.filter((person) => Boolean(person.open_to_talk)).length,
    web: open.filter((person) => sourceOf(person) === "web").length,
    github: open.filter((person) => sourceOf(person) === "github").length,
    places: [...places.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, MAX_PLACES),
  };
}

/** How many filters are on, for the "Clear" button and the empty state. */
export function activeFilters(filters: MeetFilters): number {
  return [
    filters.query.trim() !== "",
    filters.place !== "",
    filters.industry !== "",
    filters.reason !== "",
    filters.fit !== "all",
    filters.withEmail,
    filters.onlyNew,
    filters.openToTalk,
    filters.source !== "all",
    filters.status !== "all",
  ].filter(Boolean).length;
}

export interface MeetStats {
  total: number;
  strong: number;
  withEmail: number;
  fresh: number;
}

/** The numbers above a list. People turned down are not counted. */
export function peopleStats(people: MeetPerson[]): MeetStats {
  const kept = people.filter((person) => !isNotRelevant(person));
  return {
    total: kept.length,
    strong: kept.filter((person) => fitBand(person.fit) === "strong").length,
    withEmail: kept.filter((person) => Boolean(person.email)).length,
    fresh: kept.filter((person) => person.is_new).length,
  };
}

/** Everyone in the goal once, however many searches named them. */
export function uniquePeople(people: MeetGoalPeople): MeetPerson[] {
  const seen = new Set<string>();
  return allGoalPeople(people).filter((person) => {
    if (seen.has(person.id)) return false;
    seen.add(person.id);
    return true;
  });
}

const WAIT = /try again in (?:(\d+) (minute|minutes)|a minute)/i;

/** A start failure in words a person can act on. The rate limit names the
 * wait in minutes; hours read better past 90 of them. */
export function startErrorMessage(message: string, status?: number): string {
  if (status !== 429) return message;
  const match = WAIT.exec(message);
  const minutes = match?.[1] ? Number(match[1]) : 1;
  const wait =
    minutes > 90
      ? `${Math.ceil(minutes / 60)} hours`
      : `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  return `You have used today's searches. You can search again in about ${wait}.`;
}

/** When the last search finished, for "Last searched 3 hours ago". */
export function agoText(iso: string | null | undefined, now: number = Date.now()): string | null {
  const then = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(then)) return null;
  const minutes = Math.max(0, Math.round((now - then) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

const FILLER = new Set([
  "a",
  "an",
  "and",
  "at",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "who",
  "with",
  "that",
  "from",
]);

const wordsOf = (text: string): Set<string> =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word && !FILLER.has(word))
      .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word)),
  );

/** A new "who" that shares less than half its words with the old one is a
 * different goal, not a refinement of it. */
export function isBigChange(before: string, after: string): boolean {
  const a = wordsOf(before);
  const b = wordsOf(after);
  if (!a.size || !b.size) return false;
  const shared = [...a].filter((word) => b.has(word)).length;
  return shared / Math.min(a.size, b.size) < 0.5;
}

/** What a refine option would search for, in one line. */
export function optionLine(option: { who: string; where?: string[] }): string {
  const where = option.where?.length ? ` in ${option.where.join(", ")}` : "";
  return `${option.who}${where}`;
}

/** The goal's words with the option's who and where, and the same why. */
export const refineIntent = (
  intent: MeetIntent,
  option: { who: string; where?: string[] },
): MeetIntent => ({ ...intent, who: option.who, where: option.where ?? [] });

export const SEARCH_COUNT_NOTE =
  "This counts as one of your searches for today. People you already have stay in your list.";

/** Who to write to first: the best fits nobody has written to or turned down. */
export function nextUp(people: MeetPerson[], n = 4): MeetPerson[] {
  return sortPeople(
    people.filter((person) => !isNotRelevant(person) && !isInTouch(person) && person.fit != null),
    "fit",
  ).slice(0, n);
}

/** People already written to, newest search first. */
export const inTouchPeople = (people: MeetPerson[]): MeetPerson[] =>
  sortPeople(
    people.filter((person) => isInTouch(person) && !isNotRelevant(person)),
    "newest",
  );
